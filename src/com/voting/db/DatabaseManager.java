package com.voting.db;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;

/**
 * DatabaseManager — supports both SQL Server (local) and MySQL (Railway/production).
 * Which driver is used is controlled by the DB_TYPE environment variable:
 *   DB_TYPE=sqlserver  → Microsoft SQL Server (default for local dev)
 *   DB_TYPE=mysql      → MySQL (used on Railway)
 *
 * Demonstrates Encapsulation: all connection details are private.
 */
public class DatabaseManager {

    // ── DB_TYPE controls which database engine to use ──────────────────────
    private static final String DB_TYPE = System.getenv().getOrDefault("DB_TYPE", "sqlserver");

    // ── Shared config (overridden by environment variables on Railway) ──────
    private static final String DATABASE = System.getenv().getOrDefault("DB_NAME",     "voting_system");
    private static final String USERNAME = System.getenv().getOrDefault("DB_USER",     "sa");
    private static final String PASSWORD = System.getenv().get("DB_PASSWORD"); // no default: never commit a password

    // ── SQL Server specific (local dev) ────────────────────────────────────
    private static final String SQLSERVER_HOST = System.getenv().getOrDefault("DB_HOST", "localhost\\SQLEXPRESS03");

    // ── MySQL specific (Railway) ───────────────────────────────────────────
    private static final String MYSQL_HOST = System.getenv().getOrDefault("MYSQLHOST", "localhost");
    private static final String MYSQL_PORT = System.getenv().getOrDefault("MYSQLPORT", "3306");

    private Connection connection;

    public void connect() throws SQLException {
        if (PASSWORD == null || PASSWORD.isEmpty()) {
            throw new SQLException("DB_PASSWORD is not set. Set it to your database password and start again (see README).");
        }
        if ("mysql".equalsIgnoreCase(DB_TYPE)) {
            connectMySQL();
        } else {
            connectSQLServer();
        }
    }

    private void connectSQLServer() throws SQLException {
        try {
            Class.forName("com.microsoft.sqlserver.jdbc.SQLServerDriver");
        } catch (ClassNotFoundException e) {
            throw new SQLException("SQL Server JDBC driver not found.", e);
        }
        String url = "jdbc:sqlserver://" + SQLSERVER_HOST
                + ";databaseName=" + DATABASE
                + ";encrypt=false;trustServerCertificate=true";
        connection = DriverManager.getConnection(url, USERNAME, PASSWORD);
        System.out.println("  Database connected (SQL Server).");
    }

    private void connectMySQL() throws SQLException {
        try {
            Class.forName("com.mysql.cj.jdbc.Driver");
        } catch (ClassNotFoundException e) {
            throw new SQLException("MySQL JDBC driver not found.", e);
        }
        String url = "jdbc:mysql://" + MYSQL_HOST + ":" + MYSQL_PORT + "/" + DATABASE
                + "?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true";
        connection = DriverManager.getConnection(url, USERNAME, PASSWORD);
        System.out.println("  Database connected (MySQL).");
    }

    public Connection getConnection() throws SQLException {
        if (connection == null || connection.isClosed()) connect();
        return connection;
    }

    public void disconnect() {
        if (connection != null) {
            try {
                connection.close();
                System.out.println("  Database connection closed.");
            } catch (SQLException e) {
                System.err.println("Error closing connection: " + e.getMessage());
            }
        }
    }
}
