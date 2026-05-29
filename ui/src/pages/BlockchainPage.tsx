import { useEffect, useState } from 'react';
import { Link, RefreshCw, Hash, Clock } from 'lucide-react';
import { blockchainApi } from '../api';
import type { BlockSummary } from '../types';

export default function BlockchainPage() {
  const [blocks, setBlocks] = useState<BlockSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<number | null>(null);

  const load = () => { setLoading(true); blockchainApi.getBlocks().then(setBlocks).catch(console.error).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, []);

  const truncateHash = (h: string) => h.slice(0, 16) + '...' + h.slice(-8);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Blockchain Explorer</h1>
          <p className="text-slate-500 text-sm mt-1">View all vote blocks stored in the chain</p>
        </div>
        <button onClick={load} className="btn-secondary"><RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh</button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Blocks', value: blocks.length, color: '#7c3aed' },
          { label: 'Elections', value: new Set(blocks.map(b => b.electionId)).size, color: '#4f46e5' },
          { label: 'Chain Length', value: blocks.length > 0 ? blocks[blocks.length - 1].index + 1 : 0, color: '#059669' },
        ].map(s => (
          <div key={s.label} className="glass-card p-4 text-center">
            <div className="text-2xl font-bold" style={{ color: s.color }}>{s.value}</div>
            <div className="text-xs text-slate-400 mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="glass-card p-5 animate-pulse h-20" />)}</div>
      ) : blocks.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <Link size={40} className="text-slate-300 mx-auto mb-3" />
          <p className="text-slate-400">No blocks in the chain yet.</p>
          <p className="text-xs text-slate-400 mt-1">Blocks are added when votes are cast.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {blocks.map((block, i) => (
            <div key={block.index}>
              {i > 0 && <div className="flex justify-center py-1"><div className="w-0.5 h-4 bg-violet-200" /></div>}
              <div className="glass-card p-4 cursor-pointer transition-all"
                   style={expanded === block.index ? { borderColor: 'rgba(124,58,237,0.25)', background: 'rgba(124,58,237,0.04)' } : {}}
                   onClick={() => setExpanded(expanded === block.index ? null : block.index)}
                   onMouseEnter={e => { if (expanded !== block.index) e.currentTarget.style.borderColor = 'rgba(124,58,237,0.15)'; }}
                   onMouseLeave={e => { if (expanded !== block.index) e.currentTarget.style.borderColor = 'rgba(255,255,255,0.85)'; }}>
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
                       style={{ background: 'linear-gradient(135deg,#7c3aed,#4f46e5)', boxShadow: '0 3px 10px rgba(124,58,237,0.3)' }}>
                    #{block.index}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded">Election #{block.electionId}</span>
                      <span className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded">Candidate #{block.candidateId}</span>
                      <span className="text-xs text-slate-400 flex items-center gap-1"><Clock size={10} />{new Date(block.timestamp).toLocaleString()}</span>
                    </div>
                    <div className="flex items-center gap-1 mt-1.5">
                      <Hash size={11} className="text-violet-500" />
                      <span className="font-mono text-xs text-violet-600">{truncateHash(block.currentHash)}</span>
                    </div>
                  </div>
                  <div className="text-xs text-slate-400 flex-shrink-0">{expanded === block.index ? '▲' : '▼'}</div>
                </div>

                {expanded === block.index && (
                  <div className="mt-4 pt-4 space-y-2 text-xs font-mono" style={{ borderTop: '1px solid rgba(124,58,237,0.08)' }}>
                    <div className="rounded-lg p-3 bg-emerald-50 border border-emerald-100">
                      <div className="text-slate-500 mb-1 font-sans font-semibold text-xs">Current Hash</div>
                      <div className="text-emerald-700 break-all">{block.currentHash}</div>
                    </div>
                    <div className="rounded-lg p-3 bg-violet-50 border border-violet-100">
                      <div className="text-slate-500 mb-1 font-sans font-semibold text-xs">Previous Hash</div>
                      <div className="text-violet-700 break-all">{block.previousHash}</div>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {[{ label: 'Nonce', value: block.nonce }, { label: 'Election', value: `#${block.electionId}` }, { label: 'Candidate', value: `#${block.candidateId}` }].map(item => (
                        <div key={item.label} className="rounded-lg p-3 bg-slate-50 border border-slate-100">
                          <div className="text-slate-400 mb-1 font-sans font-semibold text-xs">{item.label}</div>
                          <div className="text-slate-700">{item.value}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
