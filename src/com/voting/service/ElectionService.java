package com.voting.service;

import com.voting.db.DatabaseManager;
import com.voting.model.Candidate;
import com.voting.model.Election;

import java.sql.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * ElectionService — handles all election and candidate database operations.
 * Demonstrates Encapsulation: business logic is separated from UI.
 */
public class ElectionService {

    private final DatabaseManager db;

    public ElectionService(DatabaseManager db) {
        this.db = db;
    }

    // ── Elections ──────────────────────────────────────────────────────────

    /** Creates a new election. Returns the generated ID, or -1 on failure. */
    public int createElection(String title, String description,
                               LocalDateTime startDate, LocalDateTime endDate, int adminId) {
        String sql = "INSERT INTO elections (title, description, start_date, end_date, status, created_by) " +
                     "VALUES (?, ?, ?, ?, 'PENDING', ?)";
        try (Connection conn = db.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            ps.setString(1, title.trim());
            ps.setString(2, description == null ? "" : description.trim());
            ps.setTimestamp(3, Timestamp.valueOf(startDate));
            ps.setTimestamp(4, Timestamp.valueOf(endDate));
            ps.setInt(5, adminId);
            ps.executeUpdate();
            ResultSet keys = ps.getGeneratedKeys();
            if (keys.next()) return keys.getInt(1);
        } catch (SQLException e) {
            System.err.println("createElection error: " + e.getMessage());
        }
        return -1;
    }

    /** Updates election status (PENDING → ACTIVE → CLOSED). */
    public boolean updateElectionStatus(int electionId, Election.Status status) {
        String sql = "UPDATE elections SET status = ? WHERE id = ?";
        try (Connection conn = db.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, status.name());
            ps.setInt(2, electionId);
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            System.err.println("updateElectionStatus error: " + e.getMessage());
        }
        return false;
    }

    /** Returns all elections ordered by ID. */
    public List<Election> getAllElections() {
        List<Election> list = new ArrayList<>();
        String sql = "SELECT * FROM elections ORDER BY id";
        try (Connection conn = db.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) list.add(mapElection(rs));
        } catch (SQLException e) {
            System.err.println("getAllElections error: " + e.getMessage());
        }
        return list;
    }

    /** Returns only ACTIVE elections. */
    public List<Election> getActiveElections() {
        List<Election> list = new ArrayList<>();
        String sql = "SELECT * FROM elections WHERE status = 'ACTIVE' ORDER BY id";
        try (Connection conn = db.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) list.add(mapElection(rs));
        } catch (SQLException e) {
            System.err.println("getActiveElections error: " + e.getMessage());
        }
        return list;
    }

    /** Returns a single election by ID, or null if not found. */
    public Election getElectionById(int id) {
        String sql = "SELECT * FROM elections WHERE id = ?";
        try (Connection conn = db.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, id);
            ResultSet rs = ps.executeQuery();
            if (rs.next()) return mapElection(rs);
        } catch (SQLException e) {
            System.err.println("getElectionById error: " + e.getMessage());
        }
        return null;
    }

    // ── Candidates ─────────────────────────────────────────────────────────

    /** Adds a candidate to an election. Returns generated ID or -1. */
    public int addCandidate(int electionId, String name, String party, String description) {
        String sql = "INSERT INTO candidates (election_id, name, party, description) VALUES (?, ?, ?, ?)";
        try (Connection conn = db.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            ps.setInt(1, electionId);
            ps.setString(2, name.trim());
            ps.setString(3, party == null || party.isBlank() ? "Independent" : party.trim());
            ps.setString(4, description == null ? "" : description.trim());
            ps.executeUpdate();
            ResultSet keys = ps.getGeneratedKeys();
            if (keys.next()) return keys.getInt(1);
        } catch (SQLException e) {
            System.err.println("addCandidate error: " + e.getMessage());
        }
        return -1;
    }

    /** Returns all candidates for a given election. */
    public List<Candidate> getCandidatesByElection(int electionId) {
        List<Candidate> list = new ArrayList<>();
        String sql = "SELECT * FROM candidates WHERE election_id = ? ORDER BY id";
        try (Connection conn = db.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, electionId);
            ResultSet rs = ps.executeQuery();
            while (rs.next()) list.add(mapCandidate(rs));
        } catch (SQLException e) {
            System.err.println("getCandidatesByElection error: " + e.getMessage());
        }
        return list;
    }

    /** Returns a candidate by ID, or null. */
    public Candidate getCandidateById(int candidateId) {
        String sql = "SELECT * FROM candidates WHERE id = ?";
        try (Connection conn = db.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, candidateId);
            ResultSet rs = ps.executeQuery();
            if (rs.next()) return mapCandidate(rs);
        } catch (SQLException e) {
            System.err.println("getCandidateById error: " + e.getMessage());
        }
        return null;
    }

    /** Increments the vote_count for a candidate (used by VotingService transaction). */
    public boolean incrementCandidateVote(int candidateId) {
        String sql = "UPDATE candidates SET vote_count = vote_count + 1 WHERE id = ?";
        try (Connection conn = db.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, candidateId);
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            System.err.println("incrementCandidateVote error: " + e.getMessage());
        }
        return false;
    }

    // ── Mappers ────────────────────────────────────────────────────────────

    private Election mapElection(ResultSet rs) throws SQLException {
        return new Election(
                rs.getInt("id"),
                rs.getString("title"),
                rs.getString("description"),
                rs.getTimestamp("start_date").toLocalDateTime(),
                rs.getTimestamp("end_date").toLocalDateTime(),
                Election.Status.valueOf(rs.getString("status")),
                rs.getInt("created_by")
        );
    }

    private Candidate mapCandidate(ResultSet rs) throws SQLException {
        return new Candidate(
                rs.getInt("id"),
                rs.getInt("election_id"),
                rs.getString("name"),
                rs.getString("party"),
                rs.getString("description"),
                rs.getInt("vote_count")
        );
    }
}
