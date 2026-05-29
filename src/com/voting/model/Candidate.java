package com.voting.model;

/**
 * Candidate class — stores candidate information and vote count.
 * Demonstrates Encapsulation via private fields and getters/setters.
 */
public class Candidate {

    private int id;
    private int electionId;
    private String name;
    private String party;
    private String description;
    private int voteCount;

    public Candidate() {}

    public Candidate(int id, int electionId, String name,
                     String party, String description, int voteCount) {
        this.id = id;
        this.electionId = electionId;
        this.name = name;
        this.party = party;
        this.description = description;
        this.voteCount = voteCount;
    }

    public void incrementVoteCount() {
        this.voteCount++;
    }

    public void display() {
        System.out.printf("  [%d] %-25s | Party: %-20s | Votes: %d%n",
                id, name, (party != null ? party : "Independent"), voteCount);
    }

    // ── Getters & Setters ──────────────────────────────────────────────────

    public int getId() { return id; }
    public void setId(int id) { this.id = id; }

    public int getElectionId() { return electionId; }
    public void setElectionId(int electionId) { this.electionId = electionId; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getParty() { return party; }
    public void setParty(String party) { this.party = party; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public int getVoteCount() { return voteCount; }
    public void setVoteCount(int voteCount) { this.voteCount = voteCount; }

    @Override
    public String toString() {
        return "Candidate{id=" + id + ", name='" + name +
               "', party='" + party + "', votes=" + voteCount + "}";
    }
}
