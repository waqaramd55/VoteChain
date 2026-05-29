import { Shield, LogOut, ChevronDown, Search, Bell } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-nav" style={{ height: '60px' }}>
      <div className="flex items-center h-full px-4 gap-4" style={{ marginLeft: '220px' }}>

        {/* Search bar */}
        <div className="flex-1 max-w-md relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search elections, voters, blockchain..."
            className="w-full pl-9 pr-16 py-2 text-sm rounded-xl outline-none transition-all"
            style={{
              background: '#f8f7ff',
              border: '1px solid #ede9fe',
              color: '#1e293b',
              fontSize: '0.8rem',
            }}
            onFocus={e => { e.currentTarget.style.borderColor = '#7c3aed'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(124,58,237,0.08)'; }}
            onBlur={e => { e.currentTarget.style.borderColor = '#ede9fe'; e.currentTarget.style.boxShadow = 'none'; }}
          />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 font-mono">Ctrl K</span>
        </div>

        <div className="flex items-center gap-2 ml-auto">
          {/* Notification bell */}
          <button className="relative w-9 h-9 rounded-xl flex items-center justify-center transition-colors hover:bg-violet-50"
                  style={{ border: '1px solid #eef0f6' }}>
            <Bell size={16} className="text-slate-500" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 border-2 border-white" />
          </button>

          {/* User dropdown */}
          {user && (
            <div className="relative">
              <button onClick={() => setOpen(!open)}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl transition-all hover:bg-violet-50"
                style={{ border: '1px solid transparent' }}
                onMouseEnter={e => (e.currentTarget.style.borderColor = '#ede9fe')}
                onMouseLeave={e => (e.currentTarget.style.borderColor = 'transparent')}>
                <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold"
                     style={{ background: 'linear-gradient(135deg,#7c3aed,#4f46e5)' }}>
                  {user.fullName.charAt(0).toUpperCase()}
                </div>
                <div className="text-left hidden sm:block">
                  <div className="text-xs font-semibold text-slate-700 leading-tight">{user.fullName}</div>
                  <div className="text-xs leading-tight font-medium" style={{ color: '#7c3aed' }}>{user.role}</div>
                </div>
                <ChevronDown size={12} className="text-slate-400" style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
              </button>

              {open && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
                  <div className="absolute right-0 mt-2 w-52 z-50 rounded-2xl overflow-hidden"
                       style={{ background: '#fff', border: '1px solid #eef0f6', boxShadow: '0 12px 40px rgba(0,0,0,0.1)' }}>
                    <div className="px-4 py-3" style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <div className="text-sm font-semibold text-slate-800">{user.fullName}</div>
                      <div className="text-xs text-slate-400 mt-0.5">{user.email}</div>
                      <div className="mt-2">
                        <span style={{
                          background: user.role === 'ADMIN' ? '#ede9fe' : '#d1fae5',
                          color: user.role === 'ADMIN' ? '#5b21b6' : '#065f46',
                          border: `1px solid ${user.role === 'ADMIN' ? '#c4b5fd' : '#a7f3d0'}`,
                          padding: '0.15rem 0.6rem', borderRadius: '9999px', fontSize: '0.7rem', fontWeight: 700,
                        }}>{user.role}</span>
                      </div>
                    </div>
                    <button onClick={() => { logout(); setOpen(false); }}
                      className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors">
                      <LogOut size={13} /> Sign out
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Logo area — sits over the sidebar */}
      <div className="fixed top-0 left-0 z-50 flex items-center gap-2.5 px-4"
           style={{ height: '60px', width: '220px', borderRight: '1px solid #eef0f6', background: '#fff' }}>
        <div className="w-8 h-8 rounded-xl flex items-center justify-center"
             style={{ background: 'linear-gradient(135deg,#7c3aed,#4f46e5)', boxShadow: '0 3px 10px rgba(124,58,237,0.3)' }}>
          <Shield size={16} className="text-white" />
        </div>
        <div>
          <div className="font-bold text-slate-800 text-sm leading-tight">VoteChain</div>
          <div className="text-xs text-slate-400 leading-tight">Blockchain Voting</div>
        </div>
      </div>
    </nav>
  );
}
