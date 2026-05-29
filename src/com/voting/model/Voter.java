package com.voting.model;

/**
 * Voter class — extends User (Inheritance).
 * Represents a registered voter in the system.
 */
public class Voter extends User {

    private int voterId;          // voters table PK
    private String nationalId;
    private String dateOfBirth;   // stored as "YYYY-MM-DD"
    private boolean verified;

    public Voter() {
        super();
    }

    public Voter(int id, String username, String passwordHash,
                 String fullName, String email,
                 int voterId, String nationalId,
                 String dateOfBirth, boolean verified) {
        super(id, username, passwordHash, fullName, email, "VOTER");
        this.voterId = voterId;
        this.nationalId = nationalId;
        this.dateOfBirth = dateOfBirth;
        this.verified = verified;
    }

    // ── Polymorphism: overrides abstract methods from User ─────────────────

    @Override
    public String getRole() {
        return "VOTER";
    }

    @Override
    public void displayMenu() {
        System.out.println("\n╔══════════════════════════════╗");
        System.out.println("║        VOTER MENU            ║");
        System.out.println("╠══════════════════════════════╣");
        System.out.println("║  1. View Active Elections    ║");
        System.out.println("║  2. Cast Vote                ║");
        System.out.println("║  3. Verify My Vote           ║");
        System.out.println("║  4. View Election Results    ║");
        System.out.println("║  5. My Profile               ║");
        System.out.println("║  0. Logout                   ║");
        System.out.println("╚══════════════════════════════╝");
        System.out.print("Enter choice: ");
    }

    // ── Getters & Setters ──────────────────────────────────────────────────

    public int getVoterId() { return voterId; }
    public void setVoterId(int voterId) { this.voterId = voterId; }

    public String getNationalId() { return nationalId; }
    public void setNationalId(String nationalId) { this.nationalId = nationalId; }

    public String getDateOfBirth() { return dateOfBirth; }
    public void setDateOfBirth(String dateOfBirth) { this.dateOfBirth = dateOfBirth; }

    public boolean isVerified() { return verified; }
    public void setVerified(boolean verified) { this.verified = verified; }

    @Override
    public String toString() {
        return "Voter{id=" + getId() + ", username='" + getUsername() +
               "', nationalId='" + nationalId + "', verified=" + verified + "}";
    }
}
