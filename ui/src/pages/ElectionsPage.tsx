import { useEffect, useState } from 'react';
import { Vote, Calendar, ChevronRight, CheckCircle2, Clock } from 'lucide-react';
import { electionsApi, votesApi } from '../api';
import type { Election, Candidate } from '../types';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import toast from 'react-hot-toast';

export default function ElectionsPage() {
  const { user } = useAuth();
  const [elections, setElections] = useState<Election[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Election | null>(null);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [candidatesLoading, setCandidatesLoading] = useState(false);
  const [chosenCandidate, setChosenCandidate] = useState<number | null>(null);
  const [hasVoted, setHasVoted] = useState(false);
  const [voting, setVoting] = useState(false);
  const [receipt, setReceipt] = useState<string | null>(null);
  const [filter, setFilter] = useState<'ALL' | 'ACTIVE' | 'PENDING' | 'CLOSED'>('ALL');

  useEffect(() => { electionsApi.getAll().then(setElections).catch(console.error).finally(() => setLoading(false)); }, []);

  const openElection = async (election: Election) => {
    setSelected(election); setChosenCandidate(null); setReceipt(null); setCandidatesLoading(true);
    try {
      const [cands, status] = await Promise.all([
        electionsApi.getCandidates(election.id),
        user?.role === 'VOTER' ? votesApi.status(election.id) : Promise.resolve({ hasVoted: false }),
      ]);
      setCandidates(cands); setHasVoted(status.hasVoted);
    } catch (err) { console.error(err); } finally { setCandidatesLoading(false); }
  };

  const castVote = async () => {
    if (!selected || !chosenCandidate) return;
    setVoting(true);
    try {
      const res = await votesApi.cast(selected.id, chosenCandidate);
      setReceipt(res.receipt); setHasVoted(true); toast.success('Vote cast successfully!');
    } catch (err: any) { toast.error(err.message || 'Failed to cast vote'); } finally { setVoting(false); }
  };

  const filtered = elections.filter(e => filter === 'ALL' || e.status === filter);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Elections</h1>
        <p className="text-slate-500 text-sm mt-1">Browse and participate in elections</p>
      </div>

      <div className="flex gap-2 flex-wrap">
        {(['ALL', 'ACTIVE', 'PENDING', 'CLOSED'] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className="px-4 py-1.5 rounded-lg text-xs font-semibold transition-all"
            style={filter === f
              ? { background: 'linear-gradient(135deg,#7c3aed,#4f46e5)', color: '#fff', border: '1px solid transparent', boxShadow: '0 3px 10px rgba(124,58,237,0.3)' }
              : { background: 'rgba(255,255,255,0.6)', color: '#64748b', border: '1px solid rgba(124,58,237,0.12)' }}>
            {f === 'ALL' ? 'All' : f.charAt(0) + f.slice(1).toLowerCase()}
            <span className="ml-1.5 opacity-60">{f === 'ALL' ? elections.length : elections.filter(e => e.status === f).length}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid gap-3">{[1,2,3].map(i => <div key={i} className="glass-card p-6 animate-pulse h-20" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <Vote size={36} className="mx-auto mb-3 text-slate-300" />
          <p className="text-slate-400">No elections found.</p>
        </div>
      ) : (
        <div className="grid gap-3">
          {filtered.map(election => (
            <div key={election.id} className="glass-card p-5 cursor-pointer group"
                 onClick={() => openElection(election)}
                 onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(124,58,237,0.2)')}
                 onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.85)')}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={election.status === 'ACTIVE' ? 'badge-active' : election.status === 'PENDING' ? 'badge-pending' : 'badge-closed'}>
                      {election.status === 'ACTIVE' ? 'Active' : election.status === 'PENDING' ? 'Upcoming' : 'Closed'}
                    </span>
                    <span className="text-xs text-slate-400">#{election.id}</span>
                  </div>
                  <h3 className="font-semibold text-slate-700 group-hover:text-violet-700 transition-colors truncate">{election.title}</h3>
                  {election.description && <p className="text-xs text-slate-400 mt-1 line-clamp-1">{election.description}</p>}
                  <div className="flex items-center gap-3 mt-2 text-xs text-slate-400">
                    <span className="flex items-center gap-1"><Calendar size={10} />{new Date(election.startDate).toLocaleDateString()}</span>
                    <span>→</span>
                    <span className="flex items-center gap-1"><Clock size={10} />{new Date(election.endDate).toLocaleDateString()}</span>
                  </div>
                </div>
                <ChevronRight size={16} className="flex-shrink-0 mt-1 text-slate-300 group-hover:text-violet-400 transition-colors" />
              </div>
            </div>
          ))}
        </div>
      )}

      {selected && (
        <Modal title={selected.title} onClose={() => setSelected(null)} size="lg">
          {receipt ? (
            <div className="text-center py-4">
              <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4 bg-emerald-100">
                <CheckCircle2 size={28} className="text-emerald-600" />
              </div>
              <h3 className="text-lg font-bold text-slate-800 mb-2">Vote Cast Successfully!</h3>
              <p className="text-slate-500 text-sm mb-4">Save your receipt code to verify your vote later.</p>
              <div className="rounded-xl p-4 font-mono text-sm break-all"
                   style={{ background: 'rgba(124,58,237,0.07)', border: '1px solid rgba(124,58,237,0.15)', color: '#6d28d9' }}>
                {receipt}
              </div>
              <button onClick={() => { navigator.clipboard.writeText(receipt); toast.success('Copied!'); }} className="btn-secondary mt-4">Copy Receipt</button>
            </div>
          ) : hasVoted ? (
            <div className="text-center py-6">
              <CheckCircle2 size={36} className="mx-auto mb-3 text-emerald-500" />
              <p className="text-slate-800 font-semibold">You have already voted in this election.</p>
              <p className="text-slate-400 text-sm mt-1">Use the Verify Vote page to check your receipt.</p>
            </div>
          ) : (
            <>
              <div className="mb-4">
                <p className="text-sm text-slate-500">{selected.description}</p>
                <div className="flex gap-4 mt-2 text-xs text-slate-400">
                  <span>Start: {new Date(selected.startDate).toLocaleString()}</span>
                  <span>End: {new Date(selected.endDate).toLocaleString()}</span>
                </div>
              </div>
              {candidatesLoading ? (
                <div className="space-y-2">{[1,2,3].map(i => <div key={i} className="h-14 rounded-xl animate-pulse bg-slate-100" />)}</div>
              ) : candidates.length === 0 ? (
                <p className="text-slate-400 text-center py-4">No candidates registered yet.</p>
              ) : (
                <>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Select a candidate</p>
                  <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                    {candidates.map(c => (
                      <label key={c.id} className="flex items-center gap-4 p-4 rounded-xl cursor-pointer transition-all"
                        style={chosenCandidate === c.id
                          ? { background: 'rgba(124,58,237,0.08)', border: '1px solid rgba(124,58,237,0.25)' }
                          : { background: 'rgba(255,255,255,0.6)', border: '1px solid rgba(124,58,237,0.1)' }}>
                        <input type="radio" name="candidate" value={c.id} checked={chosenCandidate === c.id}
                          onChange={() => setChosenCandidate(c.id)} className="accent-violet-600" />
                        <div className="flex-1">
                          <div className="font-medium text-slate-700">{c.name}</div>
                          <div className="text-xs text-slate-400 mt-0.5">{c.party}</div>
                        </div>
                        {chosenCandidate === c.id && <CheckCircle2 size={16} className="text-violet-600" />}
                      </label>
                    ))}
                  </div>
                  {selected.status === 'ACTIVE' && user?.role === 'VOTER' && (
                    <div className="mt-5 pt-4 flex gap-3 justify-end" style={{ borderTop: '1px solid rgba(124,58,237,0.08)' }}>
                      <button onClick={() => setSelected(null)} className="btn-secondary">Cancel</button>
                      <button onClick={castVote} disabled={!chosenCandidate || voting || !user.verified} className="btn-primary">
                        {voting ? <span className="flex items-center gap-2"><svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg>Mining block...</span>
                          : <><Vote size={15} /> Cast Vote</>}
                      </button>
                    </div>
                  )}
                  {!user?.verified && (
                    <p className="text-xs mt-3 text-center rounded-lg p-2 bg-amber-50 text-amber-700 border border-amber-200">
                      Your account must be verified by an admin before you can vote.
                    </p>
                  )}
                </>
              )}
            </>
          )}
        </Modal>
      )}
    </div>
  );
}
