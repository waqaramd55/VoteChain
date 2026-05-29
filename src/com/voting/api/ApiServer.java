package com.voting.api;

import com.sun.net.httpserver.HttpServer;
import com.sun.net.httpserver.HttpExchange;
import com.voting.auth.Authentication;
import com.voting.db.DatabaseManager;
import com.voting.service.ElectionService;
import com.voting.service.VotingService;

import java.io.*;
import java.net.InetSocketAddress;
import java.nio.file.*;
import java.util.concurrent.Executors;

/**
 * Lightweight HTTP server.
 * - Serves the React frontend from ./public/ (production/Railway)
 * - Routes all /api/* requests to the Router
 */
public class ApiServer {

    private final int port;
    private final DatabaseManager db;
    private HttpServer server;

    // Path to the built React app (set to ./public in production Docker image)
    private static final String PUBLIC_DIR = System.getenv().getOrDefault("PUBLIC_DIR", "./public");

    public ApiServer(int port, DatabaseManager db) {
        this.port = port;
        this.db = db;
    }

    public void start() throws IOException {
        Authentication auth = new Authentication(db);
        ElectionService electionService = new ElectionService(db);
        VotingService votingService = new VotingService(db, electionService);
        Router router = new Router(auth, electionService, votingService);

        server = HttpServer.create(new InetSocketAddress(port), 0);

        // ── API routes ─────────────────────────────────────────────────────
        server.createContext("/api/", exchange -> {
            exchange.getResponseHeaders().add("Access-Control-Allow-Origin", "*");
            exchange.getResponseHeaders().add("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
            exchange.getResponseHeaders().add("Access-Control-Allow-Headers", "Content-Type, Authorization");

            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }
            router.handle(exchange);
        });

        // ── Static file server for React frontend ──────────────────────────
        server.createContext("/", exchange -> {
            String uriPath = exchange.getRequestURI().getPath();

            // Resolve the file path
            Path filePath = Paths.get(PUBLIC_DIR, uriPath.equals("/") ? "index.html" : uriPath);

            // SPA fallback: if file not found, serve index.html (React Router)
            if (!Files.exists(filePath) || Files.isDirectory(filePath)) {
                filePath = Paths.get(PUBLIC_DIR, "index.html");
            }

            if (!Files.exists(filePath)) {
                String msg = "Not found";
                exchange.sendResponseHeaders(404, msg.length());
                exchange.getResponseBody().write(msg.getBytes());
                exchange.getResponseBody().close();
                return;
            }

            String contentType = getContentType(filePath.toString());
            byte[] bytes = Files.readAllBytes(filePath);
            exchange.getResponseHeaders().set("Content-Type", contentType);
            exchange.sendResponseHeaders(200, bytes.length);
            try (OutputStream os = exchange.getResponseBody()) { os.write(bytes); }
        });

        server.setExecutor(Executors.newFixedThreadPool(10));
        server.start();
        System.out.println("  Server running on http://localhost:" + port);
        System.out.println("  Serving React app from: " + PUBLIC_DIR);
    }

    public void stop() {
        if (server != null) server.stop(0);
    }

    private String getContentType(String path) {
        if (path.endsWith(".html")) return "text/html; charset=UTF-8";
        if (path.endsWith(".js"))   return "application/javascript; charset=UTF-8";
        if (path.endsWith(".css"))  return "text/css; charset=UTF-8";
        if (path.endsWith(".json")) return "application/json";
        if (path.endsWith(".svg"))  return "image/svg+xml";
        if (path.endsWith(".png"))  return "image/png";
        if (path.endsWith(".ico"))  return "image/x-icon";
        if (path.endsWith(".woff2"))return "font/woff2";
        return "application/octet-stream";
    }
}
