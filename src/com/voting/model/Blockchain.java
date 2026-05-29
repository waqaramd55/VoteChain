package com.voting.model;

import java.util.ArrayList;
import java.util.List;

/**
 * Blockchain class — maintains the chain of blocks and verifies integrity.
 * Each block's previousHash must equal the currentHash of the block before it.
 * Any tampering breaks this chain and is immediately detectable.
 *
 * Demonstrates Encapsulation and the core blockchain data structure.
 */
public class Blockchain {

    private static final int DIFFICULTY = 2;   // proof-of-work difficulty
    private static final String GENESIS_HASH = "0000000000000000000000000000000000000000000000000000000000000000";

    private List<Block> chain;

    public Blockchain() {
        this.chain = new ArrayList<>();
    }

    /**
     * Adds a new vote block to the chain.
     * The block is mined (proof-of-work) before being appended.
     */
    public Block addBlock(int electionId, String voterIdHash, int candidateId) {
        String previousHash = chain.isEmpty() ? GENESIS_HASH
                : chain.get(chain.size() - 1).getCurrentHash();

        Block block = new Block(chain.size(), electionId, voterIdHash,
                                candidateId, previousHash);
        block.mineBlock(DIFFICULTY);
        chain.add(block);
        return block;
    }

    /**
     * Loads an existing block from the database into the in-memory chain.
     * Used when restoring state on startup.
     */
    public void loadBlock(Block block) {
        chain.add(block);
    }

    /** Removes the last block — used to roll back a failed vote transaction. */
    public void removeLastBlock() {
        if (!chain.isEmpty()) chain.remove(chain.size() - 1);
    }

    /**
     * Verifies the entire chain:
     *  1. Each block's stored hash must match its recalculated hash.
     *  2. Each block's previousHash must match the prior block's currentHash.
     */
    public boolean isChainValid() {
        for (int i = 0; i < chain.size(); i++) {
            Block current = chain.get(i);

            // Check block's own hash integrity
            if (!current.isValid()) {
                System.out.println("  [TAMPERED] Block #" + i + " hash mismatch.");
                return false;
            }

            // Check linkage to previous block
            if (i > 0) {
                String expectedPrev = chain.get(i - 1).getCurrentHash();
                if (!current.getPreviousHash().equals(expectedPrev)) {
                    System.out.println("  [BROKEN LINK] Block #" + i +
                            " previousHash does not match Block #" + (i - 1));
                    return false;
                }
            }
        }
        return true;
    }

    public List<Block> getChain() { return chain; }

    public int size() { return chain.size(); }

    public void displayChain() {
        if (chain.isEmpty()) {
            System.out.println("  Blockchain is empty.");
            return;
        }
        for (Block b : chain) {
            b.display();
            System.out.println();
        }
    }
}
