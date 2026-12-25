package com.voting.auth;

import com.voting.db.DatabaseManager;
import com.voting.model.Admin;
import com.voting.model.User;
import com.voting.model.Voter;

import java.sql.*;

/**
 * Authentication — handles login verification and voter registration.
 * Demonstrates Abstraction: callers only need login() and registerVoter().
 */
public class Authentication {

    private final DatabaseManager db;

    public Authentication(DatabaseManager db) {
        this.db = db;
    }

    public static String hashPassword(String password) {
        return com.voting.model.Block.sha256(password);
    }

    /**
     * Authenticates a user. Returns Admin or Voter (Polymorphism), or null on failure.
     */
    public User login(String username, String password) {
        if (username == null || password == null) return null;
        String hash = hashPassword(password);

        String sql = "SELECT u.id, u.username, u.password_hash, u.full_name, u.email, u.role, " +
                     "v.id AS voter_id, v.national_id, v.date_of_birth, v.is_verified " +
                     "FROM users u LEFT JOIN voters v ON u.id = v.user_id " +
                     "WHERE u.username = ? AND u.password_hash = ?";

        try (Connection conn = db.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, username.trim());
            ps.setString(2, hash);
            ResultSet rs = ps.executeQuery();
            if (rs.next()) {
                String role     = rs.getString("role");
                int    id       = rs.getInt("id");
                String uname    = rs.getString("username");
                String pwHash   = rs.getString("password_hash");
                String fullName = rs.getString("full_name");
                String email    = rs.getString("email");

                if ("ADMIN".equals(role)) {
                    return new Admin(id, uname, pwHash, fullName, email);
                } else {
                    return new Voter(id, uname, pwHash, fullName, email,
                            rs.getInt("voter_id"),
                            rs.getString("national_id"),
                            rs.getString("date_of_birth"),
                            rs.getBoolean("is_verified"));
                }
            }
        } catch (SQLException e) {
            System.err.println("Login error: " + e.getMessage());
        }
        return null;
    }

    /**
     * Registers a new voter using a transaction.
     * Reads the new user's ID with getGeneratedKeys(), which works on SQL Server and MySQL.
     */
    public boolean registerVoter(String username, String password, String fullName,
                                  String email, String nationalId, String dateOfBirth) {
        if (username == null || username.isBlank()) return false;
        if (password == null || password.length() < 6) return false;
        if (fullName == null || fullName.isBlank()) return false;
        if (email == null || email.isBlank()) return false;
        if (nationalId == null || nationalId.isBlank()) return false;
        if (dateOfBirth == null || dateOfBirth.isBlank()) return false;

        String hash = hashPassword(password);
        Connection conn = null;
        try {
            conn = db.getConnection();
            conn.setAutoCommit(false);

            String userSql = "INSERT INTO users (username, password_hash, full_name, email, role) " +
                             "VALUES (?, ?, ?, ?, 'VOTER')";
            int userId;
            try (PreparedStatement ps = conn.prepareStatement(userSql, Statement.RETURN_GENERATED_KEYS)) {
                ps.setString(1, username.trim());
                ps.setString(2, hash);
                ps.setString(3, fullName.trim());
                ps.setString(4, email.trim().toLowerCase());
                ps.executeUpdate();
                ResultSet rs = ps.getGeneratedKeys();
                if (!rs.next()) throw new SQLException("Failed to get generated user ID");
                userId = rs.getInt(1);
            }

            String voterSql = "INSERT INTO voters (user_id, national_id, date_of_birth) VALUES (?, ?, ?)";
            try (PreparedStatement ps = conn.prepareStatement(voterSql)) {
                ps.setInt(1, userId);
                ps.setString(2, nationalId.trim());
                ps.setString(3, dateOfBirth.trim());
                ps.executeUpdate();
            }

            conn.commit();
            return true;

        } catch (SQLException e) {
            // Duplicate value: 2627/2601 on SQL Server, 1062 on MySQL
            if (e.getErrorCode() == 2627 || e.getErrorCode() == 2601 || e.getErrorCode() == 1062) {
                System.out.println("  Registration failed: duplicate username, email, or national ID.");
            } else {
                System.err.println("Registration error: " + e.getMessage());
            }
            rollback(conn);
        } finally {
            if (conn != null) try { conn.setAutoCommit(true); } catch (SQLException ignored) {}
        }
        return false;
    }

    public boolean usernameExists(String username) {
        String sql = "SELECT 1 FROM users WHERE username = ?";
        try (Connection conn = db.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, username);
            return ps.executeQuery().next();
        } catch (SQLException e) {
            return false;
        }
    }

    private void rollback(Connection conn) {
        if (conn != null) try { conn.rollback(); } catch (SQLException ignored) {}
    }
}
