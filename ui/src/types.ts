export interface User {
  id: number;
  username: string;
  fullName: string;
  email: string;
  role: 'ADMIN' | 'VOTER';
  token?: string;
  // voter-only
  voterId?: number;
  verified?: boolean;
}

export interface Election {
  id: number;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  status: 'PENDING' | 'ACTIVE' | 'CLOSED';
}

export interface Candidate {
  id: number;
  electionId: number;
  name: string;
  party: string;
  description: string;
  voteCount: number;
}

export interface ElectionResult {
  election: Election;
  totalVotes: number;
  candidates: {
    id: number;
    name: string;
    party: string;
    votes: number;
    percentage: number;  // number from backend
  }[];
}

export interface VoterRecord {
  voterId: number;
  username: string;
  fullName: string;
  nationalId: string;
  verified: boolean;
}

export interface BlockSummary {
  index: number;
  electionId: number;
  candidateId: number;
  timestamp: number;
  currentHash: string;
  previousHash: string;
  nonce: number;
}
