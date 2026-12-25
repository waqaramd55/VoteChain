# VoteChain — Blockchain-Based Voting System

An online voting system built with **Core Java** and **React + TypeScript**. Every vote is stored as a block in a hash chain, so changing a past vote can be detected. Developed as an Object-Oriented Programming course project.

![Admin dashboard with election and voter counts](docs/images/admin-dashboard.png)

**Jump to:** [Features](#features) · [Screenshots](#screenshots) · [Getting started](#getting-started) · [How the blockchain works](#how-the-blockchain-works) · [Limitations](#limitations)

---

## Features

### Voter
- Register with national ID and personal details
- Log in with a username and password
- Browse and participate in active elections
- Cast vote (one vote per election, enforced at both app and database level)
- Receive a unique receipt code after voting
- Verify vote using receipt code at any time
- View election results for closed elections

### Admin
- Create elections with start/end dates
- Add candidates to elections
- Activate and close elections
- Verify voter accounts before they can vote
- View real-time results with vote counts and percentages
- Explore the blockchain — view every block with its hash
- Run full blockchain integrity verification

---

## Screenshots

| Sign in | Results |
|---|---|
| ![Sign-in page](docs/images/login.png) | ![Results of a closed election](docs/images/results.png) |

**Blockchain explorer:** each vote is one block, linked to the block before it.

![Blockchain explorer listing vote blocks](docs/images/blockchain.png)

The screenshots show sample data.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript, Tailwind CSS v4, Recharts, Lucide Icons |
| Backend | Core Java 17, built-in `com.sun.net.httpserver` (no framework) |
| Database | SQL Server (local dev) / MySQL |
| Crypto | SHA-256 for password hashing and blockchain block hashing |

---

## Getting Started

You need **JDK 17 or newer**, **Node.js 20.19 or newer**, and either **SQL Server** or **MySQL**. The commands below are for Windows PowerShell. Run them from the project folder.

### 1. Create the database

Run the script for your database. It creates the `voting_system` database and its tables.

| Database | Script |
|---|---|
| SQL Server | `schema.sql` (run it in SSMS) |
| MySQL | `schema-mysql.sql` |

For SQL Server, turn on **SQL Server Authentication** and **TCP/IP**, because the app connects with a username and password.

### 2. Compile the backend

```powershell
.\compile.ps1
```

### 3. Start the backend

The database password is read from `DB_PASSWORD` and is never stored in the code. Set it in the same window before you start the server.

**SQL Server**

```powershell
$env:DB_PASSWORD = "your-database-password"
$env:DB_HOST = "localhost\SQLEXPRESS"
.\run.ps1
```

**MySQL**

```powershell
$env:DB_TYPE = "mysql"
$env:DB_USER = "root"
$env:DB_PASSWORD = "your-database-password"
java -cp "out;lib/mysql-connector-j-9.3.0.jar" com.voting.Main
```

The API runs at `http://localhost:8080`.

### 4. Start the frontend

In a second window:

```powershell
cd ui
npm install
npm run dev
```

Open `http://localhost:5173`.

### 5. Sign in

The database scripts create an admin account: username `admin`, password `Admin@123`. It is for local testing only, so change it before you put the app online.

To try a vote: register a voter, verify them as admin, create an election with candidates, set it to active, then sign in as the voter.

### Settings

| Variable | Default | Used for |
|---|---|---|
| `DB_PASSWORD` | none, required | Database password |
| `DB_TYPE` | `sqlserver` | `sqlserver` or `mysql` |
| `DB_USER` | `sa` | Database user |
| `DB_NAME` | `voting_system` | Database name |
| `DB_HOST` | `localhost\SQLEXPRESS03` | SQL Server instance |
| `MYSQLHOST`, `MYSQLPORT` | `localhost`, `3306` | MySQL server |
| `PORT` | `8080` | Backend port |

On Railway, the `Dockerfile` selects MySQL. Set `DB_USER` and `DB_PASSWORD` in the service's variables.

---

## OOP Concepts Applied

| Concept | Implementation |
|---|---|
| **Encapsulation** | All model fields are `private` with getters/setters (`User`, `Block`, `Candidate`, etc.) |
| **Inheritance** | `Voter` and `Admin` both extend the abstract `User` class |
| **Polymorphism** | `displayMenu()` and `getRole()` behave differently for `Admin` vs `Voter`; `login()` returns `User` typed as `Admin` or `Voter` at runtime |
| **Abstraction** | `User` is abstract — defines the contract without implementing it |
| **Classes & Objects** | `User`, `Voter`, `Admin`, `Candidate`, `Block`, `Blockchain`, `Election`, `Authentication` |

---

## How the Blockchain Works

Each vote creates a **Block** containing:

- SHA-256 hash of the voter's national ID, so the ID itself is not in the block
- Candidate ID
- Timestamp
- Previous block's hash (chain linkage)
- Nonce (proof of work: each hash must start with `00`)

Changing a past vote changes its hash and breaks the link to the next block. The admin's integrity check reports it.

```mermaid
flowchart LR
    A[Verified voter casts a vote] --> B[Server checks for an earlier vote]
    B --> C[Block is mined and linked to the previous hash]
    C --> D[Block, vote count and receipt are saved together]
    D --> E[Voter gets a receipt code]
```

---

## Project Structure

```
votechain/
├── src/com/voting/
│   ├── model/          ← User, Voter, Admin, Candidate, Election, Block, Blockchain
│   ├── auth/           ← Authentication (login + registration)
│   ├── db/             ← DatabaseManager (SQL Server + MySQL dual support)
│   ├── service/        ← ElectionService, VotingService (business logic)
│   ├── api/            ← ApiServer + Router (REST API + static file server)
│   └── Main.java       ← Entry point
├── ui/                 ← React + TypeScript frontend
│   └── src/
│       ├── pages/      ← 12 pages (Login, Register, Dashboards, Elections, etc.)
│       ├── components/ ← Navbar, Sidebar, StatCard, Modal
│       ├── context/    ← AuthContext (session management)
│       ├── api.ts      ← All API calls
│       └── types.ts    ← TypeScript interfaces
├── lib/                ← JDBC drivers (SQL Server + MySQL)
├── compile.ps1         ← Compile script (auto-downloads driver, compiles Java)
├── run.ps1             ← Run script
├── schema.sql          ← SQL Server schema (local development)
├── schema-mysql.sql    ← MySQL schema (Railway deployment)
└── Dockerfile          ← Multi-stage Docker build for Railway
```

---

## Limitations

This is a course project and is not ready for real elections:

- The chain is kept in one database on one server, so it is not decentralized.
- The integrity check uses the chain loaded when the server starts, so a change made directly in the database is found after the next restart.
- Passwords are hashed with plain SHA-256. A real system should use bcrypt or Argon2.
- National IDs are hashed without a secret, so someone with database access could guess them.

---

## License

This project was developed for academic purposes as part of an Object-Oriented Programming course assignment.
