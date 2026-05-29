import { useEffect, useState } from 'react';
import { Vote, BarChart3, CheckCircle, AlertCircle, Clock, TrendingUp, ArrowRight, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { electionsApi } from '../api';
import type { Election } from '../types';

interface VoterDashboardProps { onNavigate: (page: string) => void; }

export default function VoterDashboard({ onNavigate }: VoterDashboardProps) {
  const { user } = useAuth();
  const [elections, setElections] = useState<Election[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { electionsApi.getAll().then(setElections).catch(console.error).finally(() => setLoading(false)); }, []);

  const active  = elections.filter(e => e.status === 'ACTIVE').length;
  const closed  = elections.filter(e => e.status === 'CLOSED').length;
  const pending = elections.filter(e => e.status === 'PENDING').length;

  return (
    <div className="space-y-5 max-w-5xl">

      {/* ── Hero banner ── */}
      <div className="card overflow-hidden relative"
           style={{ background: 'linear-gradient(135deg, #f5f3ff 0%, #ede9fe 60%, #e0e7ff 100%)', border: '1px solid #ddd6fe', minHeight: '120px' }}>
        <div className="absolute inset-0 pointer-events-none"
             style={{ backgroundImage: 'linear-gradient(rgba(124,58,237,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(124,58,237,0.04) 1px, transparent 1px)', backgroundSize: '28px 28px' }} />
        <div className="relative z-10 p-6 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-800">Welcome back, {user?.fullName.split(' ')[0]}!</h1>
            <p className="text-slate-500 text-sm mt-1">
              {user?.verified ? 'Your account is verified. Participate in active elections.' : 'Your account is pending admin verification.'}
            </p>
            <div className="mt-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold"
                    style={user?.verified
                      ? { background: '#d1fae5', color: '#065f46', border: '1px solid #a7f3d0' }
                      : { background: '#fef3c7', color: '#92400e', border: '1px solid #fde68a' }}>
                <span className="w-1.5 h-1.5 rounded-full" style={{ background: user?.verified ? '#10b981' : '#f59e0b' }} />
                {user?.verified ? 'Account Verified' : 'Pending Verification'}
              </span>
            </div>
          </div>
          {/* Voting box mini illustration */}
          <div className="hidden md:block flex-shrink-0">
            <svg viewBox="0 0 120 100" className="w-28 h-auto" fill="none">
              <ellipse cx="60" cy="88" rx="30" ry="5" fill="rgba(124,58,237,0.1)" />
              <rect x="22" y="52" width="76" height="38" rx="5" fill="url(#vd_b1)" />
              <rect x="16" y="44" width="88" height="13" rx="4" fill="url(#vd_b2)" />
              <rect x="52" y="47" width="16" height="4" rx="2" fill="rgba(255,255,255,0.4)" />
              <rect x="52" y="22" width="16" height="26" rx="3" fill="url(#vd_p)" transform="rotate(-4 52 22)" />
              <path d="M56 34 L59 38 L66 30" stroke="#7c3aed" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" transform="rotate(-4 60 34)" />
              <defs>
                <linearGradient id="vd_b1" x1="22" y1="52" x2="98" y2="90" gradientUnits="userSpaceOnUse"><stop stopColor="#7c3aed"/><stop offset="1" stopColor="#4338ca"/></linearGradient>
                <linearGradient id="vd_b2" x1="16" y1="44" x2="104" y2="57" gradientUnits="userSpaceOnUse"><stop stopColor="#8b5cf6"/><stop offset="1" stopColor="#6366f1"/></linearGradient>
                <linearGradient id="vd_p" x1="52" y1="22" x2="68" y2="48" gradientUnits="userSpaceOnUse"><stop stopColor="#f5f3ff"/><stop offset="1" stopColor="#ddd6fe"/></linearGradient>
              </defs>
            </svg>
          </div>
        </div>
      </div>

      {/* ── Stat cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Active Elections', sub: 'Open for voting',    value: active,           color: '#10b981', bg: '#d1fae5', icon: Vote,       up: true  },
          { label: 'Closed Elections', sub: 'Completed',          value: closed,           color: '#3b82f6', bg: '#dbeafe', icon: BarChart3,  up: false },
          { label: 'Upcoming',         sub: 'Scheduled',          value: pending,          color: '#f59e0b', bg: '#fef3c7', icon: Clock,      up: false },
          { label: 'Total Elections',  sub: 'All time',           value: elections.length, color: '#7c3aed', bg: '#ede9fe', icon: TrendingUp, up: true  },
        ].map(s => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="card p-4">
              <div className="mb-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: s.bg }}>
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

      {/* Unverified warning */}
      {!user?.verified && (
        <div className="card p-4 flex items-start gap-3"
             style={{ background: '#fffbeb', borderColor: '#fde68a' }}>
          <AlertCircle size={16} className="text-amber-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-amber-800">Account Pending Verification</p>
            <p className="text-xs text-amber-600 mt-0.5">An administrator needs to verify your account before you can cast votes.</p>
          </div>
        </div>
      )}

      {/* ── Active Elections ── */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-1 h-5 rounded-full" style={{ background: '#7c3aed' }} />
            <h2 className="text-base font-bold text-slate-800">Active Elections</h2>
          </div>
          <button onClick={() => onNavigate('elections')}
            className="flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg"
            style={{ background: '#f8f7ff', color: '#5b21b6', border: '1px solid #ede9fe' }}>
            View all <ArrowRight size={12} />
          </button>
        </div>

        {loading ? (
          <div className="space-y-3">{[1,2].map(i => <div key={i} className="h-14 rounded-xl animate-pulse" style={{ background: '#f8f7ff' }} />)}</div>
        ) : elections.filter(e => e.status === 'ACTIVE').length === 0 ? (
          <div className="py-8 text-center">
            <Vote size={28} className="mx-auto mb-2 text-slate-300" />
            <p className="text-slate-400 text-sm">No active elections at the moment.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {elections.filter(e => e.status === 'ACTIVE').map(election => (
              <div key={election.id} className="flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all"
                   style={{ border: '1px solid #f1f5f9' }}
                   onClick={() => onNavigate('elections')}
                   onMouseEnter={e => (e.currentTarget.style.background = '#f8f7ff')}
                   onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: '#d1fae5' }}>
                  <Vote size={14} style={{ color: '#059669' }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-700 truncate">{election.title}</p>
                  <p className="text-xs text-slate-400">Ends: {new Date(election.endDate).toLocaleString()}</p>
                </div>
                <button onClick={e => { e.stopPropagation(); onNavigate('elections'); }} className="btn-primary text-xs px-3 py-1.5">
                  Vote Now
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
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { label: 'Cast Vote',    sub: 'Participate in elections', page: 'elections', icon: Vote,        iconBg: 'linear-gradient(135deg,#7c3aed,#6d28d9)', color: '#7c3aed', cardBg: '#f5f3ff', border: '#ddd6fe' },
            { label: 'View Results', sub: 'See election outcomes',    page: 'results',   icon: BarChart3,   iconBg: 'linear-gradient(135deg,#10b981,#059669)', color: '#059669', cardBg: '#f0fdf4', border: '#bbf7d0' },
            { label: 'Verify Vote',  sub: 'Check your receipt',       page: 'verify',    icon: CheckCircle, iconBg: 'linear-gradient(135deg,#3b82f6,#2563eb)', color: '#2563eb', cardBg: '#eff6ff', border: '#bfdbfe' },
          ].map(action => {
            const Icon = action.icon;
            return (
              <button key={action.page} onClick={() => onNavigate(action.page)}
                className="card p-4 text-left transition-all"
                style={{ background: action.cardBg, borderColor: action.border }}
                onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-2px)')}
                onMouseLeave={e => (e.currentTarget.style.transform = 'none')}>
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="text-sm font-bold text-slate-800">{action.label}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{action.sub}</div>
                  </div>
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                       style={{ background: action.iconBg, boxShadow: `0 3px 10px ${action.color}40` }}>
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
