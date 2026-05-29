import { useEffect, useState } from 'react';
import { BarChart3, Trophy, Users } from 'lucide-react';
import { electionsApi } from '../api';
import type { Election, ElectionResult } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const COLORS = ['#7c3aed', '#4f46e5', '#0ea5e9', '#10b981', '#f59e0b'];

export default function ResultsPage() {
  const [elections, setElections] = useState<Election[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [result, setResult] = useState<ElectionResult | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => { electionsApi.getAll().then(setElections).catch(console.error); }, []);

  const loadResult = async (id: number) => {
    setSelected(id); setLoading(true);
    try { setResult(await electionsApi.getResults(id)); }
    catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const chartData = result?.candidates.map(c => ({
    name: c.name.split(' ')[0], fullName: c.name, votes: c.votes,
    pct: typeof c.percentage === 'number' ? c.percentage : parseFloat(String(c.percentage)),
  })) ?? [];

  const winner = result?.candidates[0];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Election Results</h1>
        <p className="text-slate-500 text-sm mt-1">View vote counts and statistics</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-2">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Select Election</p>
          {elections.length === 0 ? (
            <div className="glass-card p-6 text-center"><p className="text-slate-400 text-sm">No elections found.</p></div>
          ) : elections.map(e => (
            <button key={e.id} onClick={() => loadResult(e.id)}
              className="w-full text-left p-4 rounded-xl transition-all"
              style={selected === e.id
                ? { background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.25)', boxShadow: '0 2px 8px rgba(124,58,237,0.1)' }
                : { background: 'rgba(255,255,255,0.65)', border: '1px solid rgba(255,255,255,0.85)', backdropFilter: 'blur(12px)' }}
              onMouseEnter={e => { if (selected !== parseInt(e.currentTarget.dataset.id || '0')) e.currentTarget.style.borderColor = 'rgba(124,58,237,0.15)'; }}
              onMouseLeave={e => { if (selected !== parseInt(e.currentTarget.dataset.id || '0')) e.currentTarget.style.borderColor = 'rgba(255,255,255,0.85)'; }}
              data-id={e.id}>
              <div className="flex items-center gap-2 mb-1">
                <span className={e.status === 'ACTIVE' ? 'badge-active' : e.status === 'PENDING' ? 'badge-pending' : 'badge-closed'}>{e.status}</span>
              </div>
              <div className={`font-medium text-sm truncate ${selected === e.id ? 'text-violet-700' : 'text-slate-700'}`}>{e.title}</div>
            </button>
          ))}
        </div>

        <div className="lg:col-span-2">
          {!selected ? (
            <div className="glass-card p-12 text-center h-full flex flex-col items-center justify-center">
              <BarChart3 size={40} className="text-slate-300 mb-3" />
              <p className="text-slate-400">Select an election to view results</p>
            </div>
          ) : loading ? (
            <div className="glass-card p-8 animate-pulse space-y-4">
              <div className="h-6 bg-slate-100 rounded w-1/2" />
              <div className="h-48 bg-slate-50 rounded-xl" />
            </div>
          ) : result ? (
            <div className="space-y-4">
              <div className="glass-card p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-slate-800">{result.election.title}</h2>
                    <p className="text-slate-500 text-sm mt-1">{result.election.description}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-slate-800">{result.totalVotes}</div>
                    <div className="text-xs text-slate-400">Total Votes</div>
                  </div>
                </div>
              </div>

              {winner && result.totalVotes > 0 && (
                <div className="glass-card p-5 bg-gradient-to-r from-amber-50 to-yellow-50 border-amber-200">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center">
                      <Trophy size={18} className="text-amber-500" />
                    </div>
                    <div>
                      <div className="text-xs text-amber-600 font-bold uppercase tracking-wider">{result.election.status === 'CLOSED' ? 'Winner' : 'Leading'}</div>
                      <div className="text-slate-800 font-bold">{winner.name}</div>
                      <div className="text-slate-500 text-xs">{winner.party} · {winner.votes} votes ({typeof winner.percentage === 'number' ? winner.percentage.toFixed(1) : winner.percentage}%)</div>
                    </div>
                  </div>
                </div>
              )}

              {chartData.length > 0 && result.totalVotes > 0 && (
                <div className="glass-card p-5">
                  <h3 className="text-sm font-semibold text-slate-600 mb-4">Vote Distribution</h3>
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                      <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{ background: 'rgba(255,255,255,0.95)', border: '1px solid rgba(124,58,237,0.15)', borderRadius: '8px', color: '#1e293b', boxShadow: '0 4px 16px rgba(124,58,237,0.1)' }}
                        formatter={(val, _name, props) => [`${val} votes (${(props.payload as any)?.pct ?? 0}%)`, (props.payload as any)?.fullName ?? '']}
                      />
                      <Bar dataKey="votes" radius={[6, 6, 0, 0]}>
                        {chartData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}

              <div className="glass-card p-5">
                <h3 className="text-sm font-semibold text-slate-600 mb-4 flex items-center gap-2"><Users size={14} /> Candidate Breakdown</h3>
                <div className="space-y-3">
                  {result.candidates.map((c, i) => {
                    const pct = typeof c.percentage === 'number' ? c.percentage : parseFloat(String(c.percentage));
                    return (
                      <div key={c.id}>
                        <div className="flex items-center justify-between mb-1.5">
                          <div className="flex items-center gap-2">
                            <div className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold text-white" style={{ background: COLORS[i % COLORS.length] }}>{i + 1}</div>
                            <span className="text-sm font-semibold text-slate-700">{c.name}</span>
                            <span className="text-xs text-slate-400">{c.party}</span>
                          </div>
                          <div className="text-right">
                            <span className="text-sm font-bold text-slate-800">{c.votes}</span>
                            <span className="text-xs text-slate-400 ml-1">({pct.toFixed(1)}%)</span>
                          </div>
                        </div>
                        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: COLORS[i % COLORS.length] }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
