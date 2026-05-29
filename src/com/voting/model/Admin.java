package com.voting.model;

/**
 * Admin class — extends User (Inheritance).
 * Manages elections, candidates, and voters.
 */
public class Admin extends User {

    public Admin() {
        super();
    }

    public Admin(int id, String username, String passwordHash,
                 String fullName, String email) {
        super(id, username, passwordHash, fullName, email, "ADMIN");
    }

    // ── Polymorphism: overrides abstract methods from User ─────────────────

    @Override
    public String getRole() {
        return "ADMIN";
    }

    @Override
    public void displayMenu() {
        System.out.println("\n╔══════════════════════════════════╗");
        System.out.println("║          ADMIN PANEL             ║");
        System.out.println("╠══════════════════════════════════╣");
        System.out.println("║  1. Create Election              ║");
        System.out.println("║  2. Manage Elections             ║");
        System.out.println("║  3. Add Candidate                ║");
        System.out.println("║  4. View All Voters              ║");
        System.out.println("║  5. Verify a Voter               ║");
        System.out.println("║  6. View Election Results        ║");
        System.out.println("║  7. Verify Blockchain Integrity  ║");
        System.out.println("║  8. View All Blocks              ║");
        System.out.println("║  0. Logout                       ║");
        System.out.println("╚══════════════════════════════════╝");
        System.out.print("Enter choice: ");
    }

    @Override
    public void displayWelcome() {
        System.out.println("\n==========================================");
        System.out.println("  Welcome, Administrator: " + getFullName());
        System.out.println("==========================================");
    }

    @Override
    public String toString() {
        return "Admin{id=" + getId() + ", username='" + getUsername() + "'}";
    }
}
