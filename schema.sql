-- ============================================================
--  Blockchain-Based Voting System — SQL Server Schema
--  Run this in SSMS against your SQL Server instance
-- ============================================================

-- Create database
IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'voting_system')
    CREATE DATABASE voting_system;
GO

USE voting_system;
GO

-- ── Users table ───────────────────────────────────────────────────────────
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='users' AND xtype='U')
CREATE TABLE users (
    id            INT IDENTITY(1,1) PRIMARY KEY,
    username      NVARCHAR(50)  NOT NULL UNIQUE,
    password_hash NVARCHAR(64)  NOT NULL,
    full_name     NVARCHAR(100) NOT NULL,
    email         NVARCHAR(100) NOT NULL UNIQUE,
    role          NVARCHAR(10)  NOT NULL DEFAULT 'VOTER'
                  CHECK (role IN ('VOTER','ADMIN')),
    created_at    DATETIME2     DEFAULT GETDATE()
);
GO

-- ── Voters table ──────────────────────────────────────────────────────────
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='voters' AND xtype='U')
CREATE TABLE voters (
    id            INT IDENTITY(1,1) PRIMARY KEY,
    user_id       INT           NOT NULL,
    national_id   NVARCHAR(20)  NOT NULL UNIQUE,
    date_of_birth DATE          NOT NULL,
    is_verified   BIT           DEFAULT 0,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
GO

-- ── Elections table ───────────────────────────────────────────────────────
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='elections' AND xtype='U')
CREATE TABLE elections (
    id          INT IDENTITY(1,1) PRIMARY KEY,
    title       NVARCHAR(200) NOT NULL,
    description NVARCHAR(MAX),
    start_date  DATETIME2     NOT NULL,
    end_date    DATETIME2     NOT NULL,
    status      NVARCHAR(10)  NOT NULL DEFAULT 'PENDING'
                CHECK (status IN ('PENDING','ACTIVE','CLOSED')),
    created_by  INT           NOT NULL,
    created_at  DATETIME2     DEFAULT GETDATE(),
    FOREIGN KEY (created_by) REFERENCES users(id)
);
GO

-- ── Candidates table ──────────────────────────────────────────────────────
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='candidates' AND xtype='U')
CREATE TABLE candidates (
    id          INT IDENTITY(1,1) PRIMARY KEY,
    election_id INT           NOT NULL,
    name        NVARCHAR(100) NOT NULL,
    party       NVARCHAR(100),
    description NVARCHAR(MAX),
    vote_count  INT           DEFAULT 0,
    FOREIGN KEY (election_id) REFERENCES elections(id) ON DELETE CASCADE
);
GO

-- ── Blockchain blocks table ───────────────────────────────────────────────
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='blocks' AND xtype='U')
CREATE TABLE blocks (
    id            INT IDENTITY(1,1) PRIMARY KEY,
    block_index   INT           NOT NULL,
    election_id   INT           NOT NULL,
    voter_id_hash NVARCHAR(64)  NOT NULL,
    candidate_id  INT           NOT NULL,
    timestamp     BIGINT        NOT NULL,
    previous_hash NVARCHAR(64)  NOT NULL,
    current_hash  NVARCHAR(64)  NOT NULL,
    nonce         INT           DEFAULT 0,
    FOREIGN KEY (election_id)  REFERENCES elections(id),
    FOREIGN KEY (candidate_id) REFERENCES candidates(id)
);
GO

-- ── Vote receipts table ───────────────────────────────────────────────────
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='vote_receipts' AND xtype='U')
CREATE TABLE vote_receipts (
    id           INT IDENTITY(1,1) PRIMARY KEY,
    voter_id     INT           NOT NULL,
    election_id  INT           NOT NULL,
    receipt_code NVARCHAR(64)  NOT NULL UNIQUE,
    voted_at     DATETIME2     DEFAULT GETDATE(),
    FOREIGN KEY (voter_id)    REFERENCES voters(id),
    FOREIGN KEY (election_id) REFERENCES elections(id),
    CONSTRAINT unique_vote UNIQUE (voter_id, election_id)
);
GO

-- ── Default admin account (password: Admin@123) ───────────────────────────
-- SHA-256 of "Admin@123"
IF NOT EXISTS (SELECT 1 FROM users WHERE username = 'admin')
INSERT INTO users (username, password_hash, full_name, email, role)
VALUES (
    'admin',
    'e86f78a8a3caf0b60d8e74e5942aa6d86dc150cd3c03338aef25b7d2d7e3acc7',
    'System Administrator',
    'admin@voting.com',
    'ADMIN'
);
GO
