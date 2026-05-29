-- ============================================================
--  VoteChain — MySQL Schema (for Railway deployment)
--  Run this after Railway provisions your MySQL database
-- ============================================================

CREATE DATABASE IF NOT EXISTS voting_system;
USE voting_system;

CREATE TABLE IF NOT EXISTS users (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    username      VARCHAR(50)  NOT NULL UNIQUE,
    password_hash VARCHAR(64)  NOT NULL,
    full_name     VARCHAR(100) NOT NULL,
    email         VARCHAR(100) NOT NULL UNIQUE,
    role          ENUM('VOTER','ADMIN') NOT NULL DEFAULT 'VOTER',
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS voters (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    user_id       INT NOT NULL,
    national_id   VARCHAR(20) NOT NULL UNIQUE,
    date_of_birth DATE NOT NULL,
    is_verified   BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS elections (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    title       VARCHAR(200) NOT NULL,
    description TEXT,
    start_date  DATETIME NOT NULL,
    end_date    DATETIME NOT NULL,
    status      ENUM('PENDING','ACTIVE','CLOSED') DEFAULT 'PENDING',
    created_by  INT NOT NULL,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS candidates (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    election_id INT NOT NULL,
    name        VARCHAR(100) NOT NULL,
    party       VARCHAR(100),
    description TEXT,
    vote_count  INT DEFAULT 0,
    FOREIGN KEY (election_id) REFERENCES elections(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS blocks (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    block_index   INT NOT NULL,
    election_id   INT NOT NULL,
    voter_id_hash VARCHAR(64) NOT NULL,
    candidate_id  INT NOT NULL,
    timestamp     BIGINT NOT NULL,
    previous_hash VARCHAR(64) NOT NULL,
    current_hash  VARCHAR(64) NOT NULL,
    nonce         INT DEFAULT 0,
    FOREIGN KEY (election_id)  REFERENCES elections(id),
    FOREIGN KEY (candidate_id) REFERENCES candidates(id)
);

CREATE TABLE IF NOT EXISTS vote_receipts (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    voter_id     INT NOT NULL,
    election_id  INT NOT NULL,
    receipt_code VARCHAR(64) NOT NULL UNIQUE,
    voted_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (voter_id)    REFERENCES voters(id),
    FOREIGN KEY (election_id) REFERENCES elections(id),
    UNIQUE KEY unique_vote (voter_id, election_id)
);

-- Default admin (password: Admin@123)
INSERT IGNORE INTO users (username, password_hash, full_name, email, role)
VALUES ('admin', SHA2('Admin@123', 256), 'System Administrator', 'admin@voting.com', 'ADMIN');
