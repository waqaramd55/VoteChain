import {
  LayoutDashboard, Vote, BarChart3, CheckCircle,
  Users, PlusCircle, Link, ShieldCheck, Menu, X, ChevronLeft
} from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

interface SidebarProps {
  active: string;
  onNavigate: (page: string) => void;
}

const voterNav = [
  { id: 'dashboard', label: 'Dashboard',   icon: LayoutDashboard },
  { id: 'elections', label: 'Elections',   icon: Vote },
  { id: 'results',   label: 'Results',     icon: BarChart3 },
  { id: 'verify',    label: 'Verify Vote', icon: CheckCircle },
];

const adminNav = [
  { id: 'dashboard',        label: 'Dashboard',        icon: LayoutDashboard },
  { id: 'manage-elections', label: 'Manage Elections',  icon: Vote },
  { id: 'create-election',  label: 'Create Election',   icon: PlusCircle },
  { id: 'voters',           label: 'Voters',            icon: Users },
  { id: 'results',          label: 'Results',           icon: BarChart3 },
  { id: 'blockchain',       label: 'Blockchain',        icon: Link },
  { id: 'integrity',        label: 'Verify Integrity',  icon: ShieldCheck },
];

export default function Sidebar({ active, onNavigate }: SidebarProps) {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const nav = user?.role === 'ADMIN' ? adminNav : voterNav;

  const NavList = () => (
    <ul className="space-y-0.5 px-3">
      {nav.map(item => {
        const Icon = item.icon;
        const isActive = active === item.id;
        return (
          <li key={item.id}>
            <button
              onClick={() => { onNavigate(item.id); setMobileOpen(false); }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all relative"
              style={{
                background: isActive ? 'linear-gradient(135deg, rgba(124,58,237,0.1) 0%, rgba(79,70,229,0.07) 100%)' : 'transparent',
                color: isActive ? '#5b21b6' : '#64748b',
                fontWeight: isActive ? 600 : 500,
              }}
              onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = '#f8f7ff'; }}
              onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = 'transparent'; }}
            >
              {/* Active left bar */}
              {isActive && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-full"
                     style={{ background: '#7c3aed' }} />
              )}
              <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                   style={{
                     background: isActive ? 'linear-gradient(135deg,#7c3aed,#4f46e5)' : '#f1f5f9',
                     boxShadow: isActive ? '0 2px 8px rgba(124,58,237,0.3)' : 'none',
                   }}>
                <Icon size={14} style={{ color: isActive ? '#fff' : '#94a3b8' }} />
              </div>
              {item.label}
              {isActive && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full" style={{ background: '#7c3aed' }} />
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );

  return (
    <>
      {/* Mobile toggle */}
      <button onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle navigation"
        style={{ display: 'none' }} className="mobile-nav-btn fixed bottom-6 right-6 z-50 w-12 h-12 rounded-full btn-primary shadow-lg">
        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden"
             style={{ background: 'rgba(0,0,0,0.2)', backdropFilter: 'blur(4px)' }}
             onClick={() => setMobileOpen(false)} />
      )}

      <aside className={`fixed top-[60px] left-0 bottom-0 glass-sidebar z-40 transition-transform duration-300 flex flex-col ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
             style={{ width: '220px' }}>

        {/* Section label */}
        <div className="px-4 pt-5 pb-3">
          <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: '#7c3aed' }}>
            {user?.role === 'ADMIN' ? 'Administration' : 'Voter Portal'}
          </p>
        </div>

        <div className="flex-1 overflow-y-auto">
          <NavList />
        </div>

        {/* Bottom user card */}
        <div className="p-3">
          <div className="rounded-2xl p-3" style={{ background: 'linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%)', border: '1px solid #ddd6fe' }}>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                   style={{ background: 'linear-gradient(135deg,#7c3aed,#4f46e5)' }}>
                {user?.fullName.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-slate-800 truncate">{user?.fullName}</div>
                <div className="flex items-center gap-1 mt-0.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span className="text-xs text-slate-400">Online</span>
                </div>
              </div>
              <button onClick={logout} className="text-slate-400 hover:text-red-500 transition-colors p-1 rounded-lg hover:bg-red-50">
                <ChevronLeft size={14} />
              </button>
            </div>
          </div>
        </div>
      </aside>

      <style>{`
        @media (max-width: 1023px) {
          .mobile-nav-btn { display: flex !important; align-items: center; justify-content: center; }
        }
      `}</style>
    </>
  );
}
