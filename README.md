# VoteChain — Blockchain-Based Voting System

A full-stack secure online voting system built with **Core Java** and **React + TypeScript**, using a **blockchain data structure** to store votes in a tamper-proof, decentralized manner. Developed as an OOP course project demonstrating real-world application of Object-Oriented Programming principles.

---

## Overview

Traditional voting systems face problems like vote manipulation, duplicate voting, lack of transparency, and security risks. VoteChain solves these by recording every vote as a cryptographically linked block in a blockchain — making tampering immediately detectable and every vote permanently verifiable.

---

## Features

### Voter
- Register with national ID and personal details
- Secure login with SHA-256 hashed passwords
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

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript, Tailwind CSS v4, Recharts, Lucide Icons |
| Backend | Core Java 17, built-in `com.sun.net.httpserver` (no framework) |
| Database | SQL Server (local dev) / MySQL (Railway deployment) |
| Crypto | SHA-256 for password hashing and blockchain block hashing |
| Deployment | Docker (multi-stage), Railway |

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
- SHA-256 hash of the voter's national ID (anonymity preserved)
- Candidate ID
- Timestamp
- Previous block's hash (chain linkage)
- Nonce (proof-of-work)

Any attempt to modify a past vote changes its hash, which breaks the link to every subsequent block — detectable instantly via the integrity check.

---

## Project Structure

```
VotingSystem.java/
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

## Local Setup (SQL Server + SSMS)

### Prerequisites
- Java 17+
- Node.js 20+
- SQL Server Express + SSMS

### 1. Import the database schema
Open SSMS → **File → Open → File** → select `schema.sql` → press **F5**

### 2. Configure your SQL Server password
Edit `src/com/voting/db/DatabaseManager.java`:
```java
private static final String PASSWORD = "your_sa_password";
```

### 3. Compile the backend
```powershell
.\compile.ps1
```
This automatically downloads the SQL Server JDBC driver and compiles all Java files.

### 4. Start the backend
```powershell
.\run.ps1
```
API server starts on `http://localhost:8080`

### 5. Start the frontend (second terminal)
```powershell
cd ui
npm install
npm run dev
```

Open **http://localhost:5173**

**Default admin credentials:** `admin` / `Admin@123`

---

## Deploy on Railway

1. Push this repository to GitHub
2. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
3. Add a **MySQL** database service
4. Set environment variables on your app:

| Variable | Value |
|---|---|
| `DB_TYPE` | `mysql` |
| `DB_NAME` | `voting_system` |
| `DB_USER` | *(from Railway MySQL service)* |
| `DB_PASSWORD` | *(from Railway MySQL service)* |
| `MYSQLHOST` | *(from Railway MySQL service)* |
| `MYSQLPORT` | `3306` |

5. In Railway MySQL → Query tab → paste contents of `schema-mysql.sql` → Run
6. Railway auto-deploys on every `git push`

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/register` | Register voter |
| GET | `/api/elections` | Get all elections |
| POST | `/api/elections` | Create election (admin) |
| PUT | `/api/elections/:id/status` | Update election status (admin) |
| GET | `/api/elections/:id/candidates` | Get candidates |
| POST | `/api/elections/:id/candidates` | Add candidate (admin) |
| GET | `/api/elections/:id/results` | Get results |
| POST | `/api/votes/cast` | Cast vote |
| POST | `/api/votes/verify` | Verify receipt |
| GET | `/api/voters` | Get all voters (admin) |
| PUT | `/api/voters/:id/verify` | Verify voter (admin) |
| GET | `/api/blockchain/verify` | Verify chain integrity (admin) |
| GET | `/api/blockchain/blocks` | Get all blocks (admin) |

---

## License

This project was developed for academic purposes as part of an Object-Oriented Programming course assignment.
