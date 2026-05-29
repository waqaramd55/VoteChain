package com.voting.model;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

/**
 * Election class — controls election details, status, and results.
 * Demonstrates Encapsulation.
 */
public class Election {

    public enum Status { PENDING, ACTIVE, CLOSED }

    private static final DateTimeFormatter FORMATTER =
            DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    private int id;
    private String title;
    private String description;
    private LocalDateTime startDate;
    private LocalDateTime endDate;
    private Status status;
    private int createdBy;   // admin user id

    public Election() {}

    public Election(int id, String title, String description,
                    LocalDateTime startDate, LocalDateTime endDate,
                    Status status, int createdBy) {
        this.id = id;
        this.title = title;
        this.description = description;
        this.startDate = startDate;
        this.endDate = endDate;
        this.status = status;
        this.createdBy = createdBy;
    }

    /**
     * Checks whether the election is currently accepting votes.
     */
    public boolean isActive() {
        LocalDateTime now = LocalDateTime.now();
        return status == Status.ACTIVE
                && now.isAfter(startDate)
                && now.isBefore(endDate);
    }

    public void display() {
        System.out.printf("  [%d] %-35s | Status: %-8s | %s → %s%n",
                id, title, status,
                startDate.format(FORMATTER),
                endDate.format(FORMATTER));
        if (description != null && !description.isBlank()) {
            System.out.println("       " + description);
        }
    }

    // ── Getters & Setters ──────────────────────────────────────────────────

    public int getId() { return id; }
    public void setId(int id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public LocalDateTime getStartDate() { return startDate; }
    public void setStartDate(LocalDateTime startDate) { this.startDate = startDate; }

    public LocalDateTime getEndDate() { return endDate; }
    public void setEndDate(LocalDateTime endDate) { this.endDate = endDate; }

    public Status getStatus() { return status; }
    public void setStatus(Status status) { this.status = status; }

    public int getCreatedBy() { return createdBy; }
    public void setCreatedBy(int createdBy) { this.createdBy = createdBy; }

    @Override
    public String toString() {
        return "Election{id=" + id + ", title='" + title +
               "', status=" + status + "}";
    }
}
