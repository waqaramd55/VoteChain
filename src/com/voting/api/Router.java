package com.voting.api;

import com.sun.net.httpserver.HttpExchange;
import com.voting.auth.Authentication;
import com.voting.model.*;
import com.voting.service.ElectionService;
import com.voting.service.VotingService;

import java.io.*;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.regex.*;

/**
 * Routes HTTP requests to the correct handler method.
 * Uses a simple pattern-matching approach — no external framework needed.
 */
public class Router {

    private final Authentication auth;
    private final ElectionService electionService;
    private final VotingService votingService;

    // Simple in-memory session store: token → User
    private final Map<String, User> sessions = new java.util.concurrent.ConcurrentHashMap<>();

    private static final DateTimeFormatter DT_UNUSED = null; // removed — parsing is inline now

    public Router(Authentication auth, ElectionService electionService, VotingService votingService) {
        this.auth = auth;
        this.electionService = electionService;
        this.votingService = votingService;
    }

    public void handle(HttpExchange ex) throws IOException {
        String path   = ex.getRequestURI().getPath();   // e.g. /api/elections/3/candidates
        String method = ex.getRequestMethod().toUpperCase();

        try {
            // ── Auth ──────────────────────────────────────────────────────
            if (path.equals("/api/auth/login")    && method.equals("POST")) { handleLogin(ex);    return; }
            if (path.equals("/api/auth/register") && method.equals("POST")) { handleRegister(ex); return; }
            if (path.equals("/api/auth/me")       && method.equals("GET"))  { handleMe(ex);       return; }

            // ── Elections ─────────────────────────────────────────────────
            if (path.equals("/api/elections") && method.equals("GET"))  { handleGetElections(ex);    return; }
            if (path.equals("/api/elections") && method.equals("POST")) { handleCreateElection(ex);  return; }
            if (path.equals("/api/elections/active") && method.equals("GET")) { handleActiveElections(ex); return; }

            Matcher elecId = Pattern.compile("^/api/elections/(\\d+)$").matcher(path);
            if (elecId.matches()) {
                if (method.equals("GET")) { handleGetElection(ex, Integer.parseInt(elecId.group(1))); return; }
            }

            Matcher elecStatus = Pattern.compile("^/api/elections/(\\d+)/status$").matcher(path);
            if (elecStatus.matches() && method.equals("PUT")) {
                handleUpdateStatus(ex, Integer.parseInt(elecStatus.group(1))); return;
            }

            Matcher candidates = Pattern.compile("^/api/elections/(\\d+)/candidates$").matcher(path);
            if (candidates.matches()) {
                int eid = Integer.parseInt(candidates.group(1));
                if (method.equals("GET"))  { handleGetCandidates(ex, eid); return; }
                if (method.equals("POST")) { handleAddCandidate(ex, eid);  return; }
            }

            Matcher results = Pattern.compile("^/api/elections/(\\d+)/results$").matcher(path);
            if (results.matches() && method.equals("GET")) {
                handleResults(ex, Integer.parseInt(results.group(1))); return;
            }

            // ── Votes ─────────────────────────────────────────────────────
            if (path.equals("/api/votes/cast")   && method.equals("POST")) { handleCastVote(ex);   return; }
            if (path.equals("/api/votes/verify") && method.equals("POST")) { handleVerifyVote(ex); return; }
            if (path.equals("/api/votes/status") && method.equals("POST")) { handleVoteStatus(ex); return; }

            // ── Voters (admin) ────────────────────────────────────────────
            if (path.equals("/api/voters") && method.equals("GET")) { handleGetVoters(ex); return; }

            Matcher verifyVoter = Pattern.compile("^/api/voters/(\\d+)/verify$").matcher(path);
            if (verifyVoter.matches() && method.equals("PUT")) {
                handleVerifyVoter(ex, Integer.parseInt(verifyVoter.group(1))); return;
            }

            // ── Blockchain (admin) ────────────────────────────────────────
            if (path.equals("/api/blockchain/verify") && method.equals("GET")) { handleBlockchainVerify(ex); return; }
            if (path.equals("/api/blockchain/blocks") && method.equals("GET")) { handleGetBlocks(ex);        return; }

            // ── 404 ───────────────────────────────────────────────────────
            sendJson(ex, 404, "{\"error\":\"Not found\"}");

        } catch (Exception e) {
            e.printStackTrace();
            sendJson(ex, 500, "{\"error\":\"Internal server error: " + e.getMessage() + "\"}");
        }
    }

    // ── Auth handlers ──────────────────────────────────────────────────────

    private void handleLogin(HttpExchange ex) throws IOException {
        Map<String, String> body = parseBody(ex);
        String username = body.getOrDefault("username", "");
        String password = body.getOrDefault("password", "");

        User user = auth.login(username, password);
        if (user == null) {
            sendJson(ex, 401, "{\"error\":\"Invalid username or password\"}");
            return;
        }

        String token = UUID.randomUUID().toString();
        sessions.put(token, user);

        String json = buildUserJson(user, token);
        sendJson(ex, 200, json);
    }

    private void handleRegister(HttpExchange ex) throws IOException {
        Map<String, String> body = parseBody(ex);
        boolean ok = auth.registerVoter(
                body.getOrDefault("username", ""),
                body.getOrDefault("password", ""),
                body.getOrDefault("fullName", ""),
                body.getOrDefault("email", ""),
                body.getOrDefault("nationalId", ""),
                body.getOrDefault("dateOfBirth", "")
        );
        if (ok) sendJson(ex, 201, "{\"message\":\"Registration successful. Await admin verification.\"}");
        else    sendJson(ex, 400, "{\"error\":\"Registration failed. Username, email, or national ID may already exist.\"}");
    }

    private void handleMe(HttpExchange ex) throws IOException {
        User user = getSessionUser(ex);
        if (user == null) { sendJson(ex, 401, "{\"error\":\"Unauthorized\"}"); return; }
        sendJson(ex, 200, buildUserJson(user, null));
    }

    // ── Election handlers ──────────────────────────────────────────────────

    private void handleGetElections(HttpExchange ex) throws IOException {
        var list = electionService.getAllElections();
        sendJson(ex, 200, electionsToJson(list));
    }

    private void handleActiveElections(HttpExchange ex) throws IOException {
        var list = electionService.getActiveElections();
        sendJson(ex, 200, electionsToJson(list));
    }

    private void handleGetElection(HttpExchange ex, int id) throws IOException {
        Election e = electionService.getElectionById(id);
        if (e == null) { sendJson(ex, 404, "{\"error\":\"Election not found\"}"); return; }
        sendJson(ex, 200, electionToJson(e));
    }

    private void handleCreateElection(HttpExchange ex) throws IOException {
        User user = getSessionUser(ex);
        if (!(user instanceof Admin)) { sendJson(ex, 403, "{\"error\":\"Admin only\"}"); return; }

        Map<String, String> body = parseBody(ex);
        String startStr = body.getOrDefault("startDate", "");
        String endStr   = body.getOrDefault("endDate", "");

        LocalDateTime start, end;
        try {
            // Accept both "yyyy-MM-ddTHH:mm" and "yyyy-MM-dd HH:mm"
            DateTimeFormatter fmt = DateTimeFormatter.ofPattern(
                    startStr.contains("T") ? "yyyy-MM-dd'T'HH:mm" : "yyyy-MM-dd HH:mm");
            start = LocalDateTime.parse(startStr, fmt);
            end   = LocalDateTime.parse(endStr,   fmt);
        } catch (Exception e) {
            sendJson(ex, 400, "{\"error\":\"Invalid date format. Use yyyy-MM-ddTHH:mm\"}");
            return;
        }

        int id = electionService.createElection(
                body.getOrDefault("title", ""),
                body.getOrDefault("description", ""),
                start, end, user.getId()
        );
        if (id > 0) sendJson(ex, 201, "{\"id\":" + id + ",\"message\":\"Election created\"}");
        else        sendJson(ex, 400, "{\"error\":\"Failed to create election\"}");
    }

    private void handleUpdateStatus(HttpExchange ex, int id) throws IOException {
        User user = getSessionUser(ex);
        if (!(user instanceof Admin)) { sendJson(ex, 403, "{\"error\":\"Admin only\"}"); return; }

        Map<String, String> body = parseBody(ex);
        String statusStr = body.getOrDefault("status", "");
        try {
            Election.Status status = Election.Status.valueOf(statusStr.toUpperCase());
            boolean ok = electionService.updateElectionStatus(id, status);
            if (ok) sendJson(ex, 200, "{\"message\":\"Status updated to " + status + "\"}");
            else    sendJson(ex, 400, "{\"error\":\"Update failed\"}");
        } catch (IllegalArgumentException e) {
            sendJson(ex, 400, "{\"error\":\"Invalid status: " + statusStr + "\"}");
        }
    }

    private void handleGetCandidates(HttpExchange ex, int electionId) throws IOException {
        var list = electionService.getCandidatesByElection(electionId);
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < list.size(); i++) {
            if (i > 0) sb.append(",");
            sb.append(candidateToJson(list.get(i)));
        }
        sb.append("]");
        sendJson(ex, 200, sb.toString());
    }

    private void handleAddCandidate(HttpExchange ex, int electionId) throws IOException {
        User user = getSessionUser(ex);
        if (!(user instanceof Admin)) { sendJson(ex, 403, "{\"error\":\"Admin only\"}"); return; }

        Map<String, String> body = parseBody(ex);
        int id = electionService.addCandidate(
                electionId,
                body.getOrDefault("name", ""),
                body.getOrDefault("party", "Independent"),
                body.getOrDefault("description", "")
        );
        if (id > 0) sendJson(ex, 201, "{\"id\":" + id + ",\"message\":\"Candidate added\"}");
        else        sendJson(ex, 400, "{\"error\":\"Failed to add candidate\"}");
    }

    private void handleResults(HttpExchange ex, int electionId) throws IOException {
        Election election = electionService.getElectionById(electionId);
        if (election == null) { sendJson(ex, 404, "{\"error\":\"Election not found\"}"); return; }

        var candidates = electionService.getCandidatesByElection(electionId);
        int total = candidates.stream().mapToInt(Candidate::getVoteCount).sum();

        StringBuilder sb = new StringBuilder();
        sb.append("{\"election\":").append(electionToJson(election));
        sb.append(",\"totalVotes\":").append(total);
        sb.append(",\"candidates\":[");
        var sorted = candidates.stream()
                .sorted((a, b) -> b.getVoteCount() - a.getVoteCount())
                .toList();
        for (int i = 0; i < sorted.size(); i++) {
            if (i > 0) sb.append(",");
            Candidate c = sorted.get(i);
            double pct = total == 0 ? 0 : (c.getVoteCount() * 100.0 / total);
            sb.append("{\"id\":").append(c.getId())
              .append(",\"name\":\"").append(esc(c.getName())).append("\"")
              .append(",\"party\":\"").append(esc(c.getParty())).append("\"")
              .append(",\"votes\":").append(c.getVoteCount())
              .append(",\"percentage\":").append(String.format("%.1f", pct))
              .append("}");
        }
        sb.append("]}");
        sendJson(ex, 200, sb.toString());
    }

    // ── Vote handlers ──────────────────────────────────────────────────────

    private void handleCastVote(HttpExchange ex) throws IOException {
        User user = getSessionUser(ex);
        if (!(user instanceof Voter voter)) { sendJson(ex, 403, "{\"error\":\"Voters only\"}"); return; }

        Map<String, String> body = parseBody(ex);
        int electionId  = Integer.parseInt(body.getOrDefault("electionId", "0"));
        int candidateId = Integer.parseInt(body.getOrDefault("candidateId", "0"));

        String receipt = votingService.castVote(voter, electionId, candidateId);
        if (receipt != null) {
            sendJson(ex, 200, "{\"receipt\":\"" + receipt + "\",\"message\":\"Vote cast successfully\"}");
        } else {
            sendJson(ex, 400, "{\"error\":\"Vote failed. You may have already voted or your account is unverified.\"}");
        }
    }

    private void handleVerifyVote(HttpExchange ex) throws IOException {
        Map<String, String> body = parseBody(ex);
        String code = body.getOrDefault("receipt", "");
        VotingService.ReceiptResult result = votingService.verifyReceipt(code);
        if (result.valid) {
            sendJson(ex, 200, "{\"valid\":true,\"message\":\"Receipt is valid\"" +
                    ",\"election\":\"" + esc(result.electionTitle) + "\"" +
                    ",\"votedAt\":\"" + esc(result.votedAt) + "\"}");
        } else {
            sendJson(ex, 200, "{\"valid\":false,\"message\":\"Receipt not found\"}");
        }
    }

    private void handleVoteStatus(HttpExchange ex) throws IOException {
        User user = getSessionUser(ex);
        if (!(user instanceof Voter voter)) { sendJson(ex, 403, "{\"error\":\"Voters only\"}"); return; }

        Map<String, String> body = parseBody(ex);
        int electionId = Integer.parseInt(body.getOrDefault("electionId", "0"));
        boolean voted = votingService.hasVoted(voter.getVoterId(), electionId);
        sendJson(ex, 200, "{\"hasVoted\":" + voted + "}");
    }

    // ── Voter management handlers ──────────────────────────────────────────

    private void handleGetVoters(HttpExchange ex) throws IOException {
        User user = getSessionUser(ex);
        if (!(user instanceof Admin)) { sendJson(ex, 403, "{\"error\":\"Admin only\"}"); return; }

        var voters = votingService.getAllVoters();
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < voters.size(); i++) {
            if (i > 0) sb.append(",");
            VotingService.VoterRecord v = voters.get(i);
            sb.append("{\"voterId\":").append(v.voterId)
              .append(",\"username\":\"").append(esc(v.username)).append("\"")
              .append(",\"fullName\":\"").append(esc(v.fullName)).append("\"")
              .append(",\"nationalId\":\"").append(esc(v.nationalId)).append("\"")
              .append(",\"verified\":").append(v.verified)
              .append("}");
        }
        sb.append("]");
        sendJson(ex, 200, sb.toString());
    }

    private void handleVerifyVoter(HttpExchange ex, int voterId) throws IOException {
        User user = getSessionUser(ex);
        if (!(user instanceof Admin)) { sendJson(ex, 403, "{\"error\":\"Admin only\"}"); return; }

        boolean ok = votingService.verifyVoter(voterId);
        if (ok) sendJson(ex, 200, "{\"message\":\"Voter verified\"}");
        else    sendJson(ex, 400, "{\"error\":\"Voter not found\"}");
    }

    // ── Blockchain handlers ────────────────────────────────────────────────

    private void handleBlockchainVerify(HttpExchange ex) throws IOException {
        User user = getSessionUser(ex);
        if (!(user instanceof Admin)) { sendJson(ex, 403, "{\"error\":\"Admin only\"}"); return; }

        boolean valid = votingService.verifyBlockchainIntegrity();
        sendJson(ex, 200, "{\"valid\":" + valid + ",\"message\":\"" +
                (valid ? "Blockchain integrity verified" : "Blockchain integrity compromised") + "\"}");
    }

    private void handleGetBlocks(HttpExchange ex) throws IOException {
        User user = getSessionUser(ex);
        if (!(user instanceof Admin)) { sendJson(ex, 403, "{\"error\":\"Admin only\"}"); return; }

        // Return block summary from DB
        var blocks = votingService.getBlockSummaries();
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < blocks.size(); i++) {
            if (i > 0) sb.append(",");
            VotingService.BlockSummary b = blocks.get(i);
            sb.append("{\"index\":").append(b.index)
              .append(",\"electionId\":").append(b.electionId)
              .append(",\"candidateId\":").append(b.candidateId)
              .append(",\"timestamp\":").append(b.timestamp)
              .append(",\"currentHash\":\"").append(b.currentHash).append("\"")
              .append(",\"previousHash\":\"").append(b.previousHash).append("\"")
              .append(",\"nonce\":").append(b.nonce)
              .append("}");
        }
        sb.append("]");
        sendJson(ex, 200, sb.toString());
    }

    // ── Utilities ──────────────────────────────────────────────────────────

    private User getSessionUser(HttpExchange ex) {
        String auth = ex.getRequestHeaders().getFirst("Authorization");
        if (auth == null || !auth.startsWith("Bearer ")) return null;
        return sessions.get(auth.substring(7));
    }

    private Map<String, String> parseBody(HttpExchange ex) throws IOException {
        String body = new String(ex.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
        Map<String, String> map = new LinkedHashMap<>();
        // Simple JSON key-value parser (handles flat string/number values)
        Pattern p = Pattern.compile("\"(\\w+)\"\\s*:\\s*\"([^\"]*)\"|\"(\\w+)\"\\s*:\\s*([\\d.]+)");
        Matcher m = p.matcher(body);
        while (m.find()) {
            if (m.group(1) != null) map.put(m.group(1), m.group(2));
            else                    map.put(m.group(3), m.group(4));
        }
        return map;
    }

    private void sendJson(HttpExchange ex, int status, String json) throws IOException {
        byte[] bytes = json.getBytes(StandardCharsets.UTF_8);
        ex.getResponseHeaders().set("Content-Type", "application/json; charset=UTF-8");
        ex.sendResponseHeaders(status, bytes.length);
        try (OutputStream os = ex.getResponseBody()) { os.write(bytes); }
    }

    private String buildUserJson(User user, String token) {
        StringBuilder sb = new StringBuilder("{");
        sb.append("\"id\":").append(user.getId()).append(",");
        sb.append("\"username\":\"").append(esc(user.getUsername())).append("\",");
        sb.append("\"fullName\":\"").append(esc(user.getFullName())).append("\",");
        sb.append("\"email\":\"").append(esc(user.getEmail())).append("\",");
        sb.append("\"role\":\"").append(user.getRole()).append("\"");
        if (user instanceof Voter v) {
            sb.append(",\"voterId\":").append(v.getVoterId());
            sb.append(",\"verified\":").append(v.isVerified());
        }
        if (token != null) sb.append(",\"token\":\"").append(token).append("\"");
        sb.append("}");
        return sb.toString();
    }

    private String electionToJson(Election e) {
        return "{\"id\":" + e.getId() +
               ",\"title\":\"" + esc(e.getTitle()) + "\"" +
               ",\"description\":\"" + esc(e.getDescription() != null ? e.getDescription() : "") + "\"" +
               ",\"startDate\":\"" + e.getStartDate() + "\"" +
               ",\"endDate\":\"" + e.getEndDate() + "\"" +
               ",\"status\":\"" + e.getStatus() + "\"}";
    }

    private String electionsToJson(java.util.List<Election> list) {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < list.size(); i++) {
            if (i > 0) sb.append(",");
            sb.append(electionToJson(list.get(i)));
        }
        sb.append("]");
        return sb.toString();
    }

    private String candidateToJson(Candidate c) {
        return "{\"id\":" + c.getId() +
               ",\"electionId\":" + c.getElectionId() +
               ",\"name\":\"" + esc(c.getName()) + "\"" +
               ",\"party\":\"" + esc(c.getParty() != null ? c.getParty() : "Independent") + "\"" +
               ",\"description\":\"" + esc(c.getDescription() != null ? c.getDescription() : "") + "\"" +
               ",\"voteCount\":" + c.getVoteCount() + "}";
    }

    /** Escapes special characters for JSON string values. */
    private String esc(String s) {
        if (s == null) return "";
        return s.replace("\\", "\\\\").replace("\"", "\\\"")
                .replace("\n", "\\n").replace("\r", "\\r");
    }
}
