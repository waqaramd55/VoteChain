package com.voting.model;

import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;

/**
 * Block class — represents a single block in the blockchain.
 * Each block stores one anonymised vote and links to the previous block
 * via its hash, making tampering detectable.
 *
 * Demonstrates Encapsulation: all fields are private.
 */
public class Block {

    private int index;
    private int electionId;
    private String voterIdHash;   // SHA-256 of voter's national ID — keeps anonymity
    private int candidateId;
    private long timestamp;
    private String previousHash;
    private String currentHash;
    private int nonce;

    public Block() {}

    public Block(int index, int electionId, String voterIdHash,
                 int candidateId, String previousHash) {
        this.index = index;
        this.electionId = electionId;
        this.voterIdHash = voterIdHash;
        this.candidateId = candidateId;
        this.previousHash = previousHash;
        this.timestamp = System.currentTimeMillis();
        this.nonce = 0;
        this.currentHash = calculateHash();
    }

    /**
     * Calculates the SHA-256 hash of this block's contents.
     * Any change to the data will produce a completely different hash.
     */
    public String calculateHash() {
        String data = index + electionId + voterIdHash +
                      candidateId + timestamp + previousHash + nonce;
        return sha256(data);
    }

    /**
     * Simple proof-of-work: mine until hash starts with the required prefix.
     * Difficulty 2 keeps it fast for a demo while still showing the concept.
     */
    public void mineBlock(int difficulty) {
        String target = "0".repeat(difficulty);
        while (!currentHash.startsWith(target)) {
            nonce++;
            currentHash = calculateHash();
        }
        System.out.println("  Block mined: " + currentHash);
    }

    /**
     * Verifies that the stored hash still matches the block's data.
     */
    public boolean isValid() {
        return currentHash.equals(calculateHash());
    }

    // ── Static helper ──────────────────────────────────────────────────────

    public static String sha256(String input) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hashBytes = digest.digest(input.getBytes("UTF-8"));
            StringBuilder sb = new StringBuilder();
            for (byte b : hashBytes) {
                sb.append(String.format("%02x", b));
            }
            return sb.toString();
        } catch (NoSuchAlgorithmException | java.io.UnsupportedEncodingException e) {
            throw new RuntimeException("SHA-256 not available", e);
        }
    }

    public void display() {
        System.out.println("  ┌─ Block #" + index);
        System.out.println("  │  Election ID  : " + electionId);
        System.out.println("  │  Candidate ID : " + candidateId);
        System.out.println("  │  Timestamp    : " + timestamp);
        System.out.println("  │  Prev Hash    : " + previousHash);
        System.out.println("  │  Curr Hash    : " + currentHash);
        System.out.println("  │  Nonce        : " + nonce);
        System.out.println("  └─ Valid        : " + isValid());
    }

    // ── Getters & Setters ──────────────────────────────────────────────────

    public int getIndex() { return index; }
    public void setIndex(int index) { this.index = index; }

    public int getElectionId() { return electionId; }
    public void setElectionId(int electionId) { this.electionId = electionId; }

    public String getVoterIdHash() { return voterIdHash; }
    public void setVoterIdHash(String voterIdHash) { this.voterIdHash = voterIdHash; }

    public int getCandidateId() { return candidateId; }
    public void setCandidateId(int candidateId) { this.candidateId = candidateId; }

    public long getTimestamp() { return timestamp; }
    public void setTimestamp(long timestamp) { this.timestamp = timestamp; }

    public String getPreviousHash() { return previousHash; }
    public void setPreviousHash(String previousHash) { this.previousHash = previousHash; }

    public String getCurrentHash() { return currentHash; }
    public void setCurrentHash(String currentHash) { this.currentHash = currentHash; }

    public int getNonce() { return nonce; }
    public void setNonce(int nonce) { this.nonce = nonce; }
}
