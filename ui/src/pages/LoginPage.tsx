import { useState } from 'react';
import { Eye, EyeOff, ArrowRight, UserPlus, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

interface LoginPageProps { onShowRegister: () => void; }

function VotingIllustration() {
  return (
    <svg viewBox="0 0 200 170" fill="none" className="w-40 h-auto mx-auto">
      <ellipse cx="100" cy="152" rx="52" ry="8" fill="rgba(124,58,237,0.08)" />
      <rect x="44" y="92" width="112" height="60" rx="6" fill="url(#li_body)" />
      <rect x="44" y="92" width="112" height="16" rx="6" fill="rgba(255,255,255,0.15)" />
      <rect x="38" y="80" width="124" height="16" rx="5" fill="url(#li_lid)" />
      <rect x="38" y="80" width="124" height="7" rx="5" fill="rgba(255,255,255,0.18)" />
      <rect x="88" y="84" width="24" height="5" rx="2.5" fill="rgba(255,255,255,0.3)" />
      <rect x="87" y="48" width="26" height="38" rx="3" fill="url(#li_paper)" transform="rotate(-4 87 48)" />
      <path d="M93 65 L97 70 L108 59" stroke="#7c3aed" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" transform="rotate(-4 100 65)" />
      <rect x="56" y="114" width="14" height="8" rx="4" fill="rgba(255,255,255,0.2)" />
      <rect x="130" y="114" width="14" height="8" rx="4" fill="rgba(255,255,255,0.2)" />
      <circle cx="28" cy="88" r="5" fill="#7c3aed" opacity="0.4" />
      <circle cx="172" cy="72" r="4" fill="#4f46e5" opacity="0.35" />
      <circle cx="158" cy="108" r="3" fill="#a78bfa" opacity="0.3" />
      <path d="M22 112 Q12 92 28 76 Q33 92 22 112Z" fill="url(#li_ll1)" opacity="0.7" />
      <path d="M30 116 Q16 96 26 78 Q36 96 30 116Z" fill="url(#li_ll2)" opacity="0.5" />
      <path d="M178 112 Q188 92 172 76 Q167 92 178 112Z" fill="url(#li_lr1)" opacity="0.7" />
      <path d="M170 116 Q184 96 174 78 Q164 96 170 116Z" fill="url(#li_lr2)" opacity="0.5" />
      <defs>
        <linearGradient id="li_body" x1="44" y1="92" x2="156" y2="152" gradientUnits="userSpaceOnUse"><stop stopColor="#7c3aed"/><stop offset="1" stopColor="#4338ca"/></linearGradient>
        <linearGradient id="li_lid" x1="38" y1="80" x2="162" y2="96" gradientUnits="userSpaceOnUse"><stop stopColor="#8b5cf6"/><stop offset="1" stopColor="#6366f1"/></linearGradient>
        <linearGradient id="li_paper" x1="87" y1="48" x2="113" y2="86" gradientUnits="userSpaceOnUse"><stop stopColor="#f5f3ff"/><stop offset="1" stopColor="#ddd6fe"/></linearGradient>
        <linearGradient id="li_ll1" x1="12" y1="76" x2="33" y2="112" gradientUnits="userSpaceOnUse"><stop stopColor="#7c3aed"/><stop offset="1" stopColor="#10b981"/></linearGradient>
        <linearGradient id="li_ll2" x1="16" y1="78" x2="36" y2="116" gradientUnits="userSpaceOnUse"><stop stopColor="#6d28d9"/><stop offset="1" stopColor="#059669"/></linearGradient>
        <linearGradient id="li_lr1" x1="188" y1="76" x2="167" y2="112" gradientUnits="userSpaceOnUse"><stop stopColor="#4f46e5"/><stop offset="1" stopColor="#10b981"/></linearGradient>
        <linearGradient id="li_lr2" x1="184" y1="78" x2="164" y2="116" gradientUnits="userSpaceOnUse"><stop stopColor="#4338ca"/><stop offset="1" stopColor="#059669"/></linearGradient>
      </defs>
    </svg>
  );
}

export default function LoginPage({ onShowRegister }: LoginPageProps) {
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) { toast.error('Please fill in all fields'); return; }
    setLoading(true);
    try { await login(username, password); }
    catch (err: any) { toast.error(err.message || 'Invalid credentials'); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex" style={{ background: '#f4f6fb' }}>
      {/* Left panel */}
      <div className="hidden lg:flex flex-col items-center justify-center w-96 flex-shrink-0 relative overflow-hidden"
           style={{ background: 'linear-gradient(160deg, #f5f3ff 0%, #ede9fe 50%, #e0e7ff 100%)', borderRight: '1px solid #ddd6fe' }}>
        <div className="absolute inset-0 pointer-events-none"
             style={{ backgroundImage: 'linear-gradient(rgba(124,58,237,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(124,58,237,0.04) 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
        <div className="relative z-10 text-center px-8">
          <VotingIllustration />
          <h2 className="text-xl font-bold text-slate-800 mt-4">Secure Blockchain Voting</h2>
          <p className="text-slate-500 text-sm mt-2 leading-relaxed">
            Every vote is cryptographically sealed, tamper-proof, and permanently recorded on the blockchain.
          </p>
          <div className="flex flex-col gap-2 mt-6 text-left">
            {[
              { label: 'SHA-256 Encrypted', color: '#7c3aed', bg: '#ede9fe' },
              { label: 'One Vote Per Person', color: '#059669', bg: '#d1fae5' },
              { label: 'Immutable Blockchain', color: '#2563eb', bg: '#dbeafe' },
              { label: 'Receipt Verification', color: '#d97706', bg: '#fef3c7' },
            ].map(f => (
              <div key={f.label} className="flex items-center gap-2.5 px-3 py-2 rounded-xl"
                   style={{ background: f.bg, border: `1px solid ${f.bg}` }}>
                <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: f.color }} />
                <span className="text-xs font-semibold" style={{ color: f.color }}>{f.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel — login form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-sm">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                 style={{ background: 'linear-gradient(135deg,#7c3aed,#4f46e5)', boxShadow: '0 4px 14px rgba(124,58,237,0.35)' }}>
              <Shield size={20} className="text-white" />
            </div>
            <div>
              <div className="font-bold text-slate-800 text-base leading-tight">VoteChain</div>
              <div className="text-xs text-slate-400 leading-tight">Blockchain Voting System</div>
            </div>
          </div>

          <h1 className="text-2xl font-bold text-slate-800 mb-1">Sign in</h1>
          <p className="text-slate-400 text-sm mb-7">Enter your credentials to access your account.</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">Username</label>
              <input type="text" value={username} onChange={e => setUsername(e.target.value)}
                placeholder="Enter your username" className="input-field" autoComplete="username" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">Password</label>
              <div className="relative">
                <input type={showPw ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)}
                  placeholder="Enter your password" className="input-field pr-10" autoComplete="current-password" />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors">
                  {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 mt-2">
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                  </svg>
                  Signing in...
                </span>
              ) : <>Sign in <ArrowRight size={15} /></>}
            </button>
          </form>

          <div className="mt-6 pt-5 text-center" style={{ borderTop: '1px solid #f1f5f9' }}>
            <p className="text-sm text-slate-400">
              New voter?{' '}
              <button onClick={onShowRegister}
                className="font-semibold transition-colors inline-flex items-center gap-1"
                style={{ color: '#7c3aed' }}
                onMouseEnter={e => (e.currentTarget.style.color = '#5b21b6')}
                onMouseLeave={e => (e.currentTarget.style.color = '#7c3aed')}>
                <UserPlus size={13} /> Create account
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
