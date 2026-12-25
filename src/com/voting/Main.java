package com.voting;

import com.voting.api.ApiServer;
import com.voting.db.DatabaseManager;

/**
 * Main entry point — starts the REST API server.
 * The React frontend connects to http://localhost:8080/api/
 */
public class Main {

    public static void main(String[] args) throws Exception {

        System.out.println("╔══════════════════════════════════════════╗");
        System.out.println("║   BLOCKCHAIN-BASED VOTING SYSTEM v2.0   ║");
        System.out.println("╚══════════════════════════════════════════╝");

        DatabaseManager db = new DatabaseManager();
        try {
            db.connect();
        } catch (Exception e) {
            System.err.println("\n[ERROR] Cannot connect to database: " + e.getMessage());
            System.err.println("  Make sure MySQL is running and schema.sql has been imported.");
            System.err.println("  Check DB_PASSWORD and the other DB_ environment variables.");
            return;
        }

        // Railway assigns PORT via environment variable; default to 8080 locally
        int port = 8080;
        String envPort = System.getenv("PORT");
        if (envPort != null && !envPort.isBlank()) {
            try { port = Integer.parseInt(envPort.trim()); } catch (NumberFormatException ignored) {}
        }

        ApiServer server = new ApiServer(port, db);
        server.start();

        System.out.println("  Open http://localhost:5173 in your browser (after running: cd ui && npm run dev)");
        System.out.println("  Press ENTER to stop the server.");

        System.in.read();
        server.stop();
        db.disconnect();
        System.out.println("  Server stopped.");
    }
}
