import { useEffect, useState } from 'react';
import { Users, UserCheck, Search, ShieldCheck } from 'lucide-react';
import { votersApi } from '../api';
import type { VoterRecord } from '../types';
import toast from 'react-hot-toast';

export default function VotersPage() {
  const [voters, setVoters] = useState<VoterRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'ALL' | 'VERIFIED' | 'PENDING'>('ALL');

  const load = () => { setLoading(true); votersApi.getAll().then(setVoters).catch(console.error).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, []);

  const verifyVoter = async (voterId: number) => {
    try { await votersApi.verify(voterId); toast.success('Voter verified'); load(); }
    catch (err: any) { toast.error(err.message || 'Failed'); }
  };

  const filtered = voters.filter(v => {
    const s = !search || v.fullName.toLowerCase().includes(search.toLowerCase()) || v.username.toLowerCase().includes(search.toLowerCase()) || v.nationalId.includes(search);
    const f = filter === 'ALL' || (filter === 'VERIFIED' && v.verified) || (filter === 'PENDING' && !v.verified);
    return s && f;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Voters</h1>
          <p className="text-slate-500 text-sm mt-1">Manage and verify registered voters</p>
        </div>
        <div className="flex gap-3">
          <div className="glass-card px-4 py-2 text-center">
            <div className="text-lg font-bold text-emerald-600">{voters.filter(v => v.verified).length}</div>
            <div className="text-xs text-slate-400">Verified</div>
          </div>
          <div className="glass-card px-4 py-2 text-center">
            <div className="text-lg font-bold text-amber-500">{voters.filter(v => !v.verified).length}</div>
            <div className="text-xs text-slate-400">Pending</div>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search by name, username, or national ID..." className="input-field pl-9" />
        </div>
        <div className="flex gap-2">
          {(['ALL', 'VERIFIED', 'PENDING'] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className="px-3 py-2 rounded-lg text-xs font-semibold transition-all"
              style={filter === f
                ? { background: 'linear-gradient(135deg,#7c3aed,#4f46e5)', color: '#fff', border: '1px solid transparent' }
                : { background: 'rgba(255,255,255,0.6)', color: '#64748b', border: '1px solid rgba(124,58,237,0.12)' }}>
              {f}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-2">{[1,2,3,4].map(i => <div key={i} className="glass-card p-4 animate-pulse h-14" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <Users size={36} className="mx-auto mb-3 text-slate-300" />
          <p className="text-slate-400">No voters found.</p>
        </div>
      ) : (
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(124,58,237,0.08)', background: 'rgba(124,58,237,0.03)' }}>
                  <th className="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Voter</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 hidden md:table-cell">National ID</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Status</th>
                  <th className="text-right px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((v, i) => (
                  <tr key={v.voterId} style={{ borderBottom: i < filtered.length - 1 ? '1px solid rgba(124,58,237,0.06)' : 'none' }}
                      onMouseEnter={e => (e.currentTarget.style.background = 'rgba(124,58,237,0.03)')}
                      onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                             style={{ background: 'linear-gradient(135deg,#7c3aed,#4f46e5)' }}>
                          {v.fullName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-medium text-slate-700">{v.fullName}</div>
                          <div className="text-xs text-slate-400">@{v.username}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 hidden md:table-cell">
                      <span className="font-mono text-xs text-slate-500 px-2 py-0.5 rounded bg-slate-100">{v.nationalId}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      {v.verified ? <span className="badge-verified">Verified</span> : <span className="badge-unverified">Pending</span>}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {!v.verified ? (
                        <button onClick={() => verifyVoter(v.voterId)} className="btn-success text-xs px-3 py-1.5">
                          <ShieldCheck size={12} /> Verify
                        </button>
                      ) : (
                        <span className="text-xs flex items-center gap-1 justify-end text-emerald-500">
                          <UserCheck size={12} /> Verified
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-5 py-3 text-xs text-slate-400" style={{ borderTop: '1px solid rgba(124,58,237,0.06)', background: 'rgba(124,58,237,0.02)' }}>
            Showing {filtered.length} of {voters.length} voters
          </div>
        </div>
      )}
    </div>
  );
}
