package com.voting.model;

/**
 * Abstract base class representing a system user.
 * Demonstrates Abstraction and Encapsulation (OOP).
 * Admin and Voter inherit from this class (Inheritance).
 */
public abstract class User {

    // Encapsulated fields — private with getters/setters
    private int id;
    private String username;
    private String passwordHash;
    private String fullName;
    private String email;
    private String role;

    public User() {}

    public User(int id, String username, String passwordHash,
                String fullName, String email, String role) {
        this.id = id;
        this.username = username;
        this.passwordHash = passwordHash;
        this.fullName = fullName;
        this.email = email;
        this.role = role;
    }

    // Abstract methods — subclasses must implement (Abstraction + Polymorphism)
    public abstract void displayMenu();
    public abstract String getRole();

    /**
     * Common login display — can be overridden (Polymorphism).
     */
    public void displayWelcome() {
        System.out.println("\n========================================");
        System.out.println("  Welcome, " + fullName + " [" + getRole() + "]");
        System.out.println("========================================");
    }

    // ── Getters & Setters ──────────────────────────────────────────────────

    public int getId() { return id; }
    public void setId(int id) { this.id = id; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getPasswordHash() { return passwordHash; }
    public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public void setRole(String role) { this.role = role; }

    @Override
    public String toString() {
        return "User{id=" + id + ", username='" + username +
               "', fullName='" + fullName + "', role='" + role + "'}";
    }
}
