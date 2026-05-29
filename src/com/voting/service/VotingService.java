package com.voting.service;

import com.voting.db.DatabaseManager;
import com.voting.model.Block;
import com.voting.model.Blockchain;
import com.voting.model.Voter;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

/**
 * VotingService — core vote-casting and blockchain persistence logic.
 * Ensures one-person-one-vote, records each vote as a blockchain block,
 * and persists blocks to MySQL for durability.
 */
public class VotingService {

    private final DatabaseManager db;
    private final ElectionService electionService;
    private final Blockchain blockchain;

    public VotingService(DatabaseManager db, ElectionService electionService) {
        this.db = db;
        this.electionService = electionService;
        this.blockchain = new Blockchain();
        loadBlockchainFromDB();
    }

    // ── Public API ─────────────────────────────────────────────────────────

    /**
     * Casts a vote atomically: block + vote_count + receipt all succeed or all roll back.
     * Returns receipt code on success, null on failure.
     */
    public String castVote(Voter voter, int electionId, int candidateId) {
        if (!voter.isVerified()) return null;
        if (hasVoted(voter.getVoterId(), electionId)) return null;

        var candidate = electionService.getCandidateById(candidateId);
        if (candidate == null || candidate.getElectionId() != electionId) return null;

        // Mine the block (outside the transaction — CPU work)
        String voterIdHash = Block.sha256(voter.getNationalId());
        Block block = blockchain.addBlock(electionId, voterIdHash, candidateId);

        // Persist everything in one transaction
        Connection conn = null;
        try {
            conn = db.getConnection();
            conn.setAutoCommit(false);

            // 1. Save block
            String blockSql = "INSERT INTO blocks (block_index, election_id, voter_id_hash, " +
                    "candidate_id, timestamp, previous_hash, current_hash, nonce) VALUES (?,?,?,?,?,?,?,?)";
            try (PreparedStatement ps = conn.prepareStatement(blockSql)) {
                ps.setInt(1, block.getIndex());
                ps.setInt(2, block.getElectionId());
                ps.setString(3, block.getVoterIdHash());
                ps.setInt(4, block.getCandidateId());
                ps.setLong(5, block.getTimestamp());
                ps.setString(6, block.getPreviousHash());
                ps.setString(7, block.getCurrentHash());
                ps.setInt(8, block.getNonce());
                ps.executeUpdate();
            }

            // 2. Increment candidate vote count
            String voteSql = "UPDATE candidates SET vote_count = vote_count + 1 WHERE id = ?";
            try (PreparedStatement ps = conn.prepareStatement(voteSql)) {
                ps.setInt(1, candidateId);
                ps.executeUpdate();
            }

            // 3. Record receipt (unique constraint prevents double-voting at DB level)
            String receipt = UUID.randomUUID().toString().replace("-", "");
            String receiptSql = "INSERT INTO vote_receipts (voter_id, election_id, receipt_code) VALUES (?,?,?)";
            try (PreparedStatement ps = conn.prepareStatement(receiptSql)) {
                ps.setInt(1, voter.getVoterId());
                ps.setInt(2, electionId);
                ps.setString(3, receipt);
                ps.executeUpdate();
            }

            conn.commit();
            return receipt;

        } catch (SQLIntegrityConstraintViolationException e) {
            // Duplicate vote caught at DB level
            rollback(conn);
            blockchain.removeLastBlock();
            return null;
        } catch (SQLException e) {
            // SQL Server error 2627/2601 = unique constraint (duplicate vote)
            if (e.getErrorCode() == 2627 || e.getErrorCode() == 2601) {
                rollback(conn);
                blockchain.removeLastBlock();
                return null;
            }
            System.err.println("castVote error: " + e.getMessage());
            rollback(conn);
            blockchain.removeLastBlock();
            return null;
        } finally {
            if (conn != null) try { conn.setAutoCommit(true); } catch (SQLException ignored) {}
        }
    }

    /** Returns true if the voter has already voted in the given election. */
    public boolean hasVoted(int voterId, int electionId) {
        String sql = "SELECT 1 FROM vote_receipts WHERE voter_id = ? AND election_id = ?";
        try (Connection conn = db.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, voterId);
            ps.setInt(2, electionId);
            return ps.executeQuery().next();
        } catch (SQLException e) {
            System.err.println("hasVoted error: " + e.getMessage());
        }
        return false;
    }

    /**
     * Verifies a receipt code. Returns a result object with valid flag + election title.
     */
    public ReceiptResult verifyReceipt(String receiptCode) {
        if (receiptCode == null || receiptCode.isBlank()) return new ReceiptResult(false, "", "");
        String sql = "SELECT e.title, vr.voted_at FROM vote_receipts vr " +
                     "JOIN elections e ON vr.election_id = e.id WHERE vr.receipt_code = ?";
        try (Connection conn = db.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, receiptCode.trim());
            ResultSet rs = ps.executeQuery();
            if (rs.next()) {
                return new ReceiptResult(true, rs.getString("title"),
                        rs.getTimestamp("voted_at").toString());
            }
        } catch (SQLException e) {
            System.err.println("verifyReceipt error: " + e.getMessage());
        }
        return new ReceiptResult(false, "", "");
    }

    /** Verifies the integrity of the entire in-memory blockchain. */
    public boolean verifyBlockchainIntegrity() {
        return blockchain.isChainValid();
    }

    /** Returns all registered voters. */
    public List<VoterRecord> getAllVoters() {
        List<VoterRecord> list = new ArrayList<>();
        String sql = "SELECT v.id AS voter_id, u.username, u.full_name, v.national_id, v.is_verified " +
                     "FROM users u JOIN voters v ON u.id = v.user_id ORDER BY u.id";
        try (Connection conn = db.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                list.add(new VoterRecord(
                        rs.getInt("voter_id"),
                        rs.getString("username"),
                        rs.getString("full_name"),
                        rs.getString("national_id"),
                        rs.getBoolean("is_verified")
                ));
            }
        } catch (SQLException e) {
            System.err.println("getAllVoters error: " + e.getMessage());
        }
        return list;
    }

    /** Marks a voter as verified. */
    public boolean verifyVoter(int voterId) {
        String sql = "UPDATE voters SET is_verified = 1 WHERE id = ? AND is_verified = 0";
        try (Connection conn = db.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, voterId);
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            System.err.println("verifyVoter error: " + e.getMessage());
        }
        return false;
    }

    /** Returns block summaries for the admin blockchain explorer. */
    public List<BlockSummary> getBlockSummaries() {
        List<BlockSummary> list = new ArrayList<>();
        String sql = "SELECT block_index, election_id, candidate_id, timestamp, " +
                     "previous_hash, current_hash, nonce FROM blocks ORDER BY block_index";
        try (Connection conn = db.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                list.add(new BlockSummary(
                        rs.getInt("block_index"), rs.getInt("election_id"),
                        rs.getInt("candidate_id"), rs.getLong("timestamp"),
                        rs.getString("previous_hash"), rs.getString("current_hash"),
                        rs.getInt("nonce")
                ));
            }
        } catch (SQLException e) {
            System.err.println("getBlockSummaries error: " + e.getMessage());
        }
        return list;
    }

    // ── Private helpers ────────────────────────────────────────────────────

    private void loadBlockchainFromDB() {
        String sql = "SELECT * FROM blocks ORDER BY block_index";
        try (Connection conn = db.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                Block b = new Block();
                b.setIndex(rs.getInt("block_index"));
                b.setElectionId(rs.getInt("election_id"));
                b.setVoterIdHash(rs.getString("voter_id_hash"));
                b.setCandidateId(rs.getInt("candidate_id"));
                b.setTimestamp(rs.getLong("timestamp"));
                b.setPreviousHash(rs.getString("previous_hash"));
                b.setCurrentHash(rs.getString("current_hash"));
                b.setNonce(rs.getInt("nonce"));
                blockchain.loadBlock(b);
            }
            System.out.println("  Blockchain loaded: " + blockchain.size() + " block(s).");
        } catch (SQLException e) {
            System.err.println("loadBlockchain error: " + e.getMessage());
        }
    }

    private void rollback(Connection conn) {
        if (conn != null) try { conn.rollback(); } catch (SQLException ignored) {}
    }

    // ── Inner record classes ───────────────────────────────────────────────

    public static class ReceiptResult {
        public final boolean valid;
        public final String electionTitle;
        public final String votedAt;
        public ReceiptResult(boolean valid, String electionTitle, String votedAt) {
            this.valid = valid;
            this.electionTitle = electionTitle;
            this.votedAt = votedAt;
        }
    }

    public static class BlockSummary {
        public final int index, electionId, candidateId, nonce;
        public final long timestamp;
        public final String previousHash, currentHash;
        public BlockSummary(int index, int electionId, int candidateId,
                            long timestamp, String previousHash, String currentHash, int nonce) {
            this.index = index; this.electionId = electionId; this.candidateId = candidateId;
            this.timestamp = timestamp; this.previousHash = previousHash;
            this.currentHash = currentHash; this.nonce = nonce;
        }
    }

    public static class VoterRecord {
        public final int voterId;
        public final String username, fullName, nationalId;
        public final boolean verified;
        public VoterRecord(int voterId, String username, String fullName,
                           String nationalId, boolean verified) {
            this.voterId = voterId; this.username = username;
            this.fullName = fullName; this.nationalId = nationalId;
            this.verified = verified;
        }
    }
}
