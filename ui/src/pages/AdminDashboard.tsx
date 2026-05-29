import { useEffect, useState } from 'react';
import { Vote, Users, BarChart3, TrendingUp, ShieldCheck, AlertTriangle, Plus, ArrowRight, Zap } from 'lucide-react';
import { electionsApi, votersApi, blockchainApi } from '../api';
import type { Election } from '../types';

interface AdminDashboardProps { onNavigate: (page: string) => void; }

// Mini sparkline removed

// Shield illustration for hero banner
function ShieldIllustration() {
  return (
    <svg viewBox="0 0 200 180" fill="none" className="w-44 h-auto" xmlns="http://www.w3.org/2000/svg">
      {/* Floating cubes background */}
      <rect x="140" y="20" width="28" height="28" rx="5" fill="rgba(167,139,250,0.25)" transform="rotate(15 154 34)" />
      <rect x="155" y="55" width="20" height="20" rx="4" fill="rgba(139,92,246,0.2)" transform="rotate(-10 165 65)" />
      <rect x="130" y="80" width="16" height="16" rx="3" fill="rgba(196,181,253,0.3)" transform="rotate(8 138 88)" />
      <rect x="160" y="100" width="22" height="22" rx="4" fill="rgba(167,139,250,0.2)" transform="rotate(-5 171 111)" />
      <rect x="10" y="30" width="18" height="18" rx="3" fill="rgba(196,181,253,0.2)" transform="rotate(12 19 39)" />
      <rect x="25" y="65" width="14" height="14" rx="3" fill="rgba(139,92,246,0.15)" transform="rotate(-8 32 72)" />

      {/* Main shield */}
      <path d="M100 15 L140 32 L140 80 C140 110 120 130 100 140 C80 130 60 110 60 80 L60 32 Z"
            fill="url(#sh_grad)" opacity="0.15" />
      <path d="M100 20 L136 36 L136 80 C136 108 118 127 100 136 C82 127 64 108 64 80 L64 36 Z"
            fill="url(#sh_grad2)" />
      {/* Shield shine */}
      <path d="M100 20 L136 36 L136 60 C120 55 100 50 80 55 L64 50 L64 36 Z"
            fill="rgba(255,255,255,0.2)" />
      {/* Check mark */}
      <path d="M82 78 L94 90 L120 65" stroke="white" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />

      {/* Glow ring */}
      <circle cx="100" cy="80" r="52" stroke="rgba(124,58,237,0.12)" strokeWidth="1.5" fill="none" strokeDasharray="4 4" />
      <circle cx="100" cy="80" r="62" stroke="rgba(124,58,237,0.07)" strokeWidth="1" fill="none" />

      <defs>
        <linearGradient id="sh_grad" x1="60" y1="15" x2="140" y2="140" gradientUnits="userSpaceOnUse">
          <stop stopColor="#7c3aed" /><stop offset="1" stopColor="#4f46e5" />
        </linearGradient>
        <linearGradient id="sh_grad2" x1="64" y1="20" x2="136" y2="136" gradientUnits="userSpaceOnUse">
          <stop stopColor="#8b5cf6" /><stop offset="0.5" stopColor="#6d28d9" /><stop offset="1" stopColor="#4338ca" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export default function AdminDashboard({ onNavigate }: AdminDashboardProps) {
  const [elections, setElections] = useState<Election[]>([]);
  const [voterCount, setVoterCount] = useState(0);
  const [chainValid, setChainValid] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([electionsApi.getAll(), votersApi.getAll(), blockchainApi.verify()])
      .then(([elecs, voters, chain]) => { setElections(elecs); setVoterCount(voters.length); setChainValid(chain.valid); })
      .catch(console.error).finally(() => setLoading(false));
  }, []);

  const active  = elections.filter(e => e.status === 'ACTIVE').length;
  const closed  = elections.filter(e => e.status === 'CLOSED').length;
  const pending = elections.filter(e => e.status === 'PENDING').length;

  return (
    <div className="space-y-5 max-w-5xl">

      {/* ── Hero banner ── */}
      <div className="card overflow-hidden relative"
           style={{ background: 'linear-gradient(135deg, #f5f3ff 0%, #ede9fe 60%, #e0e7ff 100%)', border: '1px solid #ddd6fe', minHeight: '140px' }}>
        {/* Subtle grid */}
        <div className="absolute inset-0 pointer-events-none"
             style={{ backgroundImage: 'linear-gradient(rgba(124,58,237,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(124,58,237,0.04) 1px, transparent 1px)', backgroundSize: '28px 28px' }} />

        <div className="relative z-10 flex items-center justify-between p-6">
          <div className="flex-1">
            <h1 className="text-xl font-bold text-slate-800">Welcome back, System Administrator!</h1>
            <p className="text-slate-500 text-sm mt-1">Manage elections, verify voters, and ensure blockchain integrity.</p>

            {/* Integrity status inline */}
            {chainValid !== null && (
              <div className="flex items-center gap-2 mt-4">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-sm font-semibold"
                     style={chainValid
                       ? { background: '#d1fae5', color: '#065f46', border: '1px solid #a7f3d0' }
                       : { background: '#fee2e2', color: '#991b1b', border: '1px solid #fecaca' }}>
                  {chainValid
                    ? <ShieldCheck size={14} />
                    : <AlertTriangle size={14} />}
                  <span>Blockchain Integrity: {chainValid ? 'Verified' : 'COMPROMISED'}</span>
                  {chainValid && <span style={{ color: '#059669' }}>✓</span>}
                </div>
                <button onClick={() => onNavigate('integrity')}
                  className="flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-xl transition-all"
                  style={{ background: 'rgba(124,58,237,0.1)', color: '#5b21b6', border: '1px solid rgba(124,58,237,0.2)' }}>
                  View Details <ArrowRight size={12} />
                </button>
              </div>
            )}
            {chainValid === null && loading && (
              <div className="mt-4 h-8 w-48 rounded-xl animate-pulse" style={{ background: 'rgba(124,58,237,0.1)' }} />
            )}
          </div>

          {/* Shield illustration */}
          <div className="hidden md:block flex-shrink-0 ml-4">
            <ShieldIllustration />
          </div>
        </div>
      </div>

      {/* ── Stat cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Active Elections', sub: 'Running elections',    value: active,        color: '#10b981', bg: '#d1fae5', icon: Vote,       up: true  },
          { label: 'Total Voters',     sub: 'Registered voters',    value: voterCount,    color: '#7c3aed', bg: '#ede9fe', icon: Users,      up: true  },
          { label: 'Closed Elections', sub: 'Completed',            value: closed,        color: '#3b82f6', bg: '#dbeafe', icon: BarChart3,  up: false },
          { label: 'Upcoming',         sub: 'Scheduled elections',  value: pending,       color: '#f59e0b', bg: '#fef3c7', icon: TrendingUp, up: false },
        ].map(s => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="card p-4">
              <div className="mb-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                     style={{ background: s.bg }}>
                  <Icon size={18} style={{ color: s.color }} />
                </div>
              </div>
              <div className="text-2xl font-bold text-slate-800">{loading ? '—' : s.value}</div>
              <div className="text-sm font-medium text-slate-700 mt-0.5">{s.label}</div>
              <div className="text-xs text-slate-400 mt-0.5">{s.sub}</div>
            </div>
          );
        })}
      </div>

      {/* ── Recent Elections ── */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-1 h-5 rounded-full" style={{ background: '#7c3aed' }} />
            <h2 className="text-base font-bold text-slate-800">Recent Elections</h2>
          </div>
          <button onClick={() => onNavigate('manage-elections')}
            className="flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg transition-all"
            style={{ background: '#f8f7ff', color: '#5b21b6', border: '1px solid #ede9fe' }}>
            Manage all <ArrowRight size={12} />
          </button>
        </div>

        {loading ? (
          <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-14 rounded-xl animate-pulse" style={{ background: '#f8f7ff' }} />)}</div>
        ) : elections.length === 0 ? (
          <div className="py-10 text-center">
            {/* Voting box illustration */}
            <svg viewBox="0 0 120 100" className="w-24 h-auto mx-auto mb-3" fill="none">
              <ellipse cx="60" cy="88" rx="30" ry="5" fill="rgba(124,58,237,0.08)" />
              <rect x="22" y="52" width="76" height="38" rx="5" fill="url(#db1)" />
              <rect x="16" y="44" width="88" height="13" rx="4" fill="url(#db2)" />
              <rect x="52" y="47" width="16" height="4" rx="2" fill="rgba(255,255,255,0.4)" />
              <rect x="52" y="22" width="16" height="26" rx="3" fill="url(#dp1)" transform="rotate(-4 52 22)" />
              <path d="M56 34 L59 38 L66 30" stroke="#7c3aed" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" transform="rotate(-4 60 34)" />
              <path d="M14 80 Q6 65 18 52 Q22 65 14 80Z" fill="url(#ll1)" opacity="0.7" />
              <path d="M20 84 Q10 68 16 54 Q24 68 20 84Z" fill="url(#ll2)" opacity="0.5" />
              <path d="M106 80 Q114 65 102 52 Q98 65 106 80Z" fill="url(#lr1)" opacity="0.7" />
              <path d="M100 84 Q110 68 104 54 Q96 68 100 84Z" fill="url(#lr2)" opacity="0.5" />
              <defs>
                <linearGradient id="db1" x1="22" y1="52" x2="98" y2="90" gradientUnits="userSpaceOnUse"><stop stopColor="#7c3aed"/><stop offset="1" stopColor="#4338ca"/></linearGradient>
                <linearGradient id="db2" x1="16" y1="44" x2="104" y2="57" gradientUnits="userSpaceOnUse"><stop stopColor="#8b5cf6"/><stop offset="1" stopColor="#6366f1"/></linearGradient>
                <linearGradient id="dp1" x1="52" y1="22" x2="68" y2="48" gradientUnits="userSpaceOnUse"><stop stopColor="#f5f3ff"/><stop offset="1" stopColor="#ddd6fe"/></linearGradient>
                <linearGradient id="ll1" x1="6" y1="52" x2="22" y2="80" gradientUnits="userSpaceOnUse"><stop stopColor="#7c3aed"/><stop offset="1" stopColor="#10b981"/></linearGradient>
                <linearGradient id="ll2" x1="10" y1="54" x2="24" y2="84" gradientUnits="userSpaceOnUse"><stop stopColor="#6d28d9"/><stop offset="1" stopColor="#059669"/></linearGradient>
                <linearGradient id="lr1" x1="114" y1="52" x2="98" y2="80" gradientUnits="userSpaceOnUse"><stop stopColor="#4f46e5"/><stop offset="1" stopColor="#10b981"/></linearGradient>
                <linearGradient id="lr2" x1="110" y1="54" x2="96" y2="84" gradientUnits="userSpaceOnUse"><stop stopColor="#4338ca"/><stop offset="1" stopColor="#059669"/></linearGradient>
              </defs>
            </svg>
            <p className="font-semibold text-slate-700 text-sm">No elections yet.</p>
            <p className="text-slate-400 text-xs mt-1 mb-4">Create your first election to get started.</p>
            <button onClick={() => onNavigate('create-election')} className="btn-primary text-sm">
              <Plus size={14} /> Create First Election
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {elections.slice(0, 5).map(e => (
              <div key={e.id} className="flex items-center gap-3 p-3 rounded-xl transition-all cursor-pointer"
                   style={{ border: '1px solid #f1f5f9' }}
                   onMouseEnter={el => (el.currentTarget.style.background = '#f8f7ff')}
                   onMouseLeave={el => (el.currentTarget.style.background = 'transparent')}>
                <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                     style={{ background: e.status === 'ACTIVE' ? '#d1fae5' : e.status === 'PENDING' ? '#fef3c7' : '#f1f5f9' }}>
                  <Vote size={14} style={{ color: e.status === 'ACTIVE' ? '#059669' : e.status === 'PENDING' ? '#d97706' : '#94a3b8' }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-700 truncate">{e.title}</p>
                  <p className="text-xs text-slate-400">{new Date(e.startDate).toLocaleDateString()} → {new Date(e.endDate).toLocaleDateString()}</p>
                </div>
                <span className={e.status === 'ACTIVE' ? 'badge-active' : e.status === 'PENDING' ? 'badge-pending' : 'badge-closed'}>{e.status}</span>
                <button onClick={() => onNavigate('manage-elections')}
                  className="text-xs font-semibold px-3 py-1.5 rounded-lg transition-all flex-shrink-0"
                  style={{ background: '#f8f7ff', color: '#5b21b6', border: '1px solid #ede9fe' }}>
                  Manage
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Quick Actions ── */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Zap size={16} style={{ color: '#f59e0b' }} />
          <h2 className="text-base font-bold text-slate-800">Quick Actions</h2>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: 'Create Election',  sub: 'Start a new election',       page: 'create-election', icon: Vote,       iconBg: 'linear-gradient(135deg,#7c3aed,#6d28d9)', color: '#7c3aed', cardBg: '#f5f3ff', border: '#ddd6fe' },
            { label: 'Manage Voters',    sub: 'View and manage voters',      page: 'voters',          icon: Users,      iconBg: 'linear-gradient(135deg,#3b82f6,#2563eb)', color: '#2563eb', cardBg: '#eff6ff', border: '#bfdbfe' },
            { label: 'Verify Integrity', sub: 'Check blockchain integrity',  page: 'integrity',       icon: ShieldCheck,iconBg: 'linear-gradient(135deg,#10b981,#059669)', color: '#059669', cardBg: '#f0fdf4', border: '#bbf7d0' },
            { label: 'View Results',     sub: 'See election results',        page: 'results',         icon: BarChart3,  iconBg: 'linear-gradient(135deg,#f59e0b,#d97706)', color: '#d97706', cardBg: '#fffbeb', border: '#fde68a' },
          ].map(a => {
            const Icon = a.icon;
            return (
              <button key={a.page} onClick={() => onNavigate(a.page)}
                className="card p-4 text-left group transition-all"
                style={{ background: a.cardBg, borderColor: a.border }}
                onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-2px)')}
                onMouseLeave={e => (e.currentTarget.style.transform = 'none')}>
                <div className="flex items-start justify-between mb-3">
                  <div className="text-left">
                    <div className="text-sm font-bold text-slate-800">{a.label}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{a.sub}</div>
                  </div>
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                       style={{ background: a.iconBg, boxShadow: `0 3px 10px ${a.color}40` }}>
                    <Icon size={16} className="text-white" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

    </div>
  );
}
