import type {
  User, Election, Candidate, ElectionResult, VoterRecord, BlockSummary
} from './types';

const BASE = '/api';

function getToken(): string | null {
  return localStorage.getItem('token');
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${BASE}${path}`, { ...options, headers });

  // Auto-logout on 401
  if (res.status === 401) {
    localStorage.removeItem('token');
    window.location.reload();
    throw new Error('Session expired. Please log in again.');
  }

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data as T;
}

// ── Auth ──────────────────────────────────────────────────────────────────

export const authApi = {
  login: (username: string, password: string) =>
    request<User>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),

  register: (data: {
    username: string; password: string; fullName: string;
    email: string; nationalId: string; dateOfBirth: string;
  }) =>
    request<{ message: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  me: () => request<User>('/auth/me'),
};

// ── Elections ─────────────────────────────────────────────────────────────

export const electionsApi = {
  getAll:    () => request<Election[]>('/elections'),
  getActive: () => request<Election[]>('/elections/active'),
  getById:   (id: number) => request<Election>(`/elections/${id}`),

  create: (data: { title: string; description: string; startDate: string; endDate: string }) =>
    request<{ id: number; message: string }>('/elections', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateStatus: (id: number, status: string) =>
    request<{ message: string }>(`/elections/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    }),

  getCandidates: (electionId: number) =>
    request<Candidate[]>(`/elections/${electionId}/candidates`),

  addCandidate: (electionId: number, data: { name: string; party: string; description: string }) =>
    request<{ id: number; message: string }>(`/elections/${electionId}/candidates`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getResults: (electionId: number) =>
    request<ElectionResult>(`/elections/${electionId}/results`),
};

// ── Votes ─────────────────────────────────────────────────────────────────

export const votesApi = {
  cast: (electionId: number, candidateId: number) =>
    request<{ receipt: string; message: string }>('/votes/cast', {
      method: 'POST',
      body: JSON.stringify({ electionId, candidateId }),
    }),

  verify: (receipt: string) =>
    request<{ valid: boolean; message: string; election?: string; votedAt?: string }>('/votes/verify', {
      method: 'POST',
      body: JSON.stringify({ receipt }),
    }),

  status: (electionId: number) =>
    request<{ hasVoted: boolean }>('/votes/status', {
      method: 'POST',
      body: JSON.stringify({ electionId }),
    }),
};

// ── Voters (admin) ────────────────────────────────────────────────────────

export const votersApi = {
  getAll: () => request<VoterRecord[]>('/voters'),
  verify: (voterId: number) =>
    request<{ message: string }>(`/voters/${voterId}/verify`, { method: 'PUT' }),
};

// ── Blockchain (admin) ────────────────────────────────────────────────────

export const blockchainApi = {
  verify:    () => request<{ valid: boolean; message: string }>('/blockchain/verify'),
  getBlocks: () => request<BlockSummary[]>('/blockchain/blocks'),
};
