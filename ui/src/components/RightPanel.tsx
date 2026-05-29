import { Shield, Lock, CheckCircle, Link, Zap } from 'lucide-react';

export default function RightPanel() {
  const cardStyle = {
    background: 'rgba(255,255,255,0.6)',
    backdropFilter: 'blur(20px)',
    border: '1px solid rgba(255,255,255,0.85)',
    boxShadow: '0 4px 20px rgba(124,58,237,0.07), inset 0 1px 0 rgba(255,255,255,0.9)',
  };

  return (
    <div className="flex flex-col gap-2 sticky top-[76px]">

      {/* ── Voting illustration card ── */}
      <div className="rounded-2xl overflow-hidden relative"
           style={{
             background: 'linear-gradient(145deg, rgba(124,58,237,0.12) 0%, rgba(79,70,229,0.08) 50%, rgba(59,130,246,0.06) 100%)',
             border: '1px solid rgba(124,58,237,0.18)',
             backdropFilter: 'blur(20px)',
             boxShadow: '0 8px 32px rgba(124,58,237,0.1), inset 0 1px 0 rgba(255,255,255,0.6)',
           }}>
        <div className="absolute top-0 right-0 w-28 h-28 rounded-full pointer-events-none"
             style={{ background: 'radial-gradient(circle, rgba(124,58,237,0.15) 0%, transparent 70%)', transform: 'translate(30%,-30%)' }} />
        <div className="absolute bottom-0 left-0 w-20 h-20 rounded-full pointer-events-none"
             style={{ background: 'radial-gradient(circle, rgba(59,130,246,0.12) 0%, transparent 70%)', transform: 'translate(-30%,30%)' }} />

        <div className="p-4 relative z-10">
          <div className="flex justify-center mb-2">
            <svg viewBox="0 0 160 140" fill="none" className="w-28 h-auto">
              <ellipse cx="80" cy="122" rx="42" ry="7" fill="rgba(124,58,237,0.1)" />
              <rect x="30" y="72" width="100" height="52" rx="6" fill="url(#rp_body)" />
              <rect x="30" y="72" width="100" height="14" rx="6" fill="rgba(255,255,255,0.12)" />
              <rect x="24" y="60" width="112" height="16" rx="5" fill="url(#rp_lid)" />
              <rect x="24" y="60" width="112" height="7" rx="5" fill="rgba(255,255,255,0.15)" />
              <rect x="68" y="64" width="24" height="5" rx="2.5" fill="rgba(255,255,255,0.3)" />
              <rect x="68" y="30" width="24" height="34" rx="3" fill="url(#rp_paper)" transform="rotate(-5 68 30)" />
              <path d="M73 46 L77 51 L87 40" stroke="#7c3aed" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" transform="rotate(-5 80 46)" />
              <rect x="42" y="92" width="12" height="7" rx="3.5" fill="rgba(255,255,255,0.18)" />
              <rect x="106" y="92" width="12" height="7" rx="3.5" fill="rgba(255,255,255,0.18)" />
              <circle cx="18" cy="70" r="4.5" fill="#7c3aed" opacity="0.45" />
              <circle cx="142" cy="58" r="3.5" fill="#4f46e5" opacity="0.4" />
              <circle cx="130" cy="90" r="2.5" fill="#a78bfa" opacity="0.35" />
              <circle cx="28" cy="105" r="2" fill="#818cf8" opacity="0.35" />
              <path d="M14 96 Q4 76 20 60 Q25 76 14 96Z" fill="url(#rp_ll1)" opacity="0.7" />
              <path d="M22 100 Q8 80 18 62 Q28 80 22 100Z" fill="url(#rp_ll2)" opacity="0.5" />
              <path d="M146 96 Q156 76 140 60 Q135 76 146 96Z" fill="url(#rp_rl1)" opacity="0.7" />
              <path d="M138 100 Q152 80 142 62 Q132 80 138 100Z" fill="url(#rp_rl2)" opacity="0.5" />
              <defs>
                <linearGradient id="rp_body" x1="30" y1="72" x2="130" y2="124" gradientUnits="userSpaceOnUse"><stop stopColor="#7c3aed"/><stop offset="1" stopColor="#4338ca"/></linearGradient>
                <linearGradient id="rp_lid" x1="24" y1="60" x2="136" y2="76" gradientUnits="userSpaceOnUse"><stop stopColor="#8b5cf6"/><stop offset="1" stopColor="#6366f1"/></linearGradient>
                <linearGradient id="rp_paper" x1="68" y1="30" x2="92" y2="64" gradientUnits="userSpaceOnUse"><stop stopColor="#f5f3ff"/><stop offset="1" stopColor="#ddd6fe"/></linearGradient>
                <linearGradient id="rp_ll1" x1="4" y1="60" x2="25" y2="96" gradientUnits="userSpaceOnUse"><stop stopColor="#7c3aed"/><stop offset="1" stopColor="#10b981"/></linearGradient>
                <linearGradient id="rp_ll2" x1="8" y1="62" x2="28" y2="100" gradientUnits="userSpaceOnUse"><stop stopColor="#6d28d9"/><stop offset="1" stopColor="#059669"/></linearGradient>
                <linearGradient id="rp_rl1" x1="156" y1="60" x2="135" y2="96" gradientUnits="userSpaceOnUse"><stop stopColor="#4f46e5"/><stop offset="1" stopColor="#10b981"/></linearGradient>
                <linearGradient id="rp_rl2" x1="152" y1="62" x2="132" y2="100" gradientUnits="userSpaceOnUse"><stop stopColor="#4338ca"/><stop offset="1" stopColor="#059669"/></linearGradient>
              </defs>
            </svg>
          </div>
          <h3 className="text-center font-bold text-slate-800 text-sm mb-0.5">Secure Blockchain Voting</h3>
          <p className="text-center text-xs text-slate-500 leading-relaxed">
            Every vote is cryptographically sealed and stored as an immutable block.
          </p>
        </div>
      </div>

      {/* ── Security features ── */}
      <div className="rounded-2xl p-3" style={cardStyle}>
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Security Features</p>
        <div className="space-y-1.5">
          {[
            { icon: Shield,      label: 'SHA-256 Encryption',   sub: 'All passwords & votes hashed', color: '#7c3aed' },
            { icon: Link,        label: 'Blockchain Storage',    sub: 'Tamper-proof vote chain',      color: '#4f46e5' },
            { icon: Lock,        label: 'One Vote Per Person',   sub: 'Enforced at DB level',         color: '#2563eb' },
            { icon: CheckCircle, label: 'Receipt Verification', sub: 'Verify your vote anytime',     color: '#059669' },
            { icon: Zap,         label: 'Proof of Work',        sub: 'Blocks mined before storing',  color: '#d97706' },
          ].map(item => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="flex items-center gap-2.5">
                <div className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0"
                     style={{ background: `${item.color}15`, border: `1px solid ${item.color}22` }}>
                  <Icon size={12} style={{ color: item.color }} />
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-700 leading-tight">{item.label}</div>
                  <div className="text-xs text-slate-400 leading-tight">{item.sub}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Blockchain steps ── */}
      <div className="rounded-2xl p-3" style={cardStyle}>
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">How Blockchain Works</p>
        <div>
          {[
            { num: '1', label: 'Vote Cast',      hash: '0x7c3a...ed12', color: '#7c3aed' },
            { num: '2', label: 'Block Mined',    hash: '0x4f46...e5ab', color: '#4f46e5' },
            { num: '3', label: 'Chain Linked',   hash: '0x2563...eb9f', color: '#2563eb' },
            { num: '4', label: 'Stored Forever', hash: '0x0596...69c4', color: '#059669' },
          ].map((step, i) => (
            <div key={step.num}>
              <div className="flex items-center gap-2 py-1">
                <div className="w-5 h-5 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                     style={{ background: step.color, boxShadow: `0 2px 6px ${step.color}40` }}>
                  {step.num}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-semibold text-slate-700 leading-tight">{step.label}</div>
                  <div className="font-mono text-xs truncate leading-tight" style={{ color: step.color, opacity: 0.65 }}>{step.hash}</div>
                </div>
              </div>
              {i < 3 && (
                <div className="ml-2.5">
                  <div className="w-0.5 h-2 rounded-full" style={{ background: `${step.color}25` }} />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* ── Trust badge ── */}
      <div className="rounded-2xl p-3 text-center"
           style={{
             background: 'linear-gradient(135deg, rgba(124,58,237,0.08) 0%, rgba(79,70,229,0.05) 100%)',
             border: '1px solid rgba(124,58,237,0.15)',
             backdropFilter: 'blur(20px)',
           }}>
        <div className="flex justify-center gap-1 mb-1">
          {['🔒', '⛓️', '✅'].map((e, i) => <span key={i} className="text-base">{e}</span>)}
        </div>
        <p className="text-xs font-semibold text-violet-700">Trusted & Transparent</p>
        <p className="text-xs text-slate-400 mt-0.5">Every vote is verifiable, every block is permanent.</p>
      </div>

    </div>
  );
}
