import { useState } from 'react';
import { ArrowLeft, UserPlus, Eye, EyeOff, Shield } from 'lucide-react';
import { authApi } from '../api';
import toast from 'react-hot-toast';

interface RegisterPageProps { onBack: () => void; }

export default function RegisterPage({ onBack }: RegisterPageProps) {
  const [form, setForm] = useState({ fullName: '', username: '', password: '', email: '', nationalId: '', dateOfBirth: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (Object.values(form).some(v => !v)) { toast.error('All fields are required'); return; }
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      await authApi.register(form);
      toast.success('Registration successful! Await admin verification.');
      onBack();
    } catch (err: any) { toast.error(err.message || 'Registration failed'); } finally { setLoading(false); }
  };

  const L = "block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5";

  return (
    <div className="min-h-screen page-bg grid-bg flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-0 left-1/4 w-96 h-96 rounded-full pointer-events-none"
           style={{ background: 'radial-gradient(circle, rgba(124,58,237,0.1) 0%, transparent 70%)' }} />
      <div className="absolute bottom-0 right-1/4 w-80 h-80 rounded-full pointer-events-none"
           style={{ background: 'radial-gradient(circle, rgba(79,70,229,0.08) 0%, transparent 70%)' }} />

      <div className="w-full max-w-lg relative z-10">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl mb-3"
               style={{ background: 'linear-gradient(135deg,#7c3aed,#4f46e5)', boxShadow: '0 4px 14px rgba(124,58,237,0.35)' }}>
            <Shield size={22} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800">VoteChain</h1>
          <p className="text-slate-400 text-sm mt-0.5">Create your voter account</p>
        </div>

        <div className="glass-card p-7">
          <div className="flex items-center gap-3 mb-6">
            <button onClick={onBack} className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-violet-50 transition-colors border border-transparent hover:border-violet-100">
              <ArrowLeft size={15} />
            </button>
            <h2 className="text-base font-semibold text-slate-700">Voter Registration</h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div><label className={L}>Full Name</label><input type="text" value={form.fullName} onChange={handleChange('fullName')} placeholder="John Doe" className="input-field" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><label className={L}>Username</label><input type="text" value={form.username} onChange={handleChange('username')} placeholder="johndoe" className="input-field" autoComplete="off" /></div>
              <div>
                <label className={L}>Password</label>
                <div className="relative">
                  <input type={showPw ? 'text' : 'password'} value={form.password} onChange={handleChange('password')} placeholder="Min. 6 characters" className="input-field pr-10" autoComplete="new-password" />
                  <button type="button" onClick={() => setShowPw(p => !p)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors">
                    {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>
            </div>
            <div><label className={L}>Email Address</label><input type="email" value={form.email} onChange={handleChange('email')} placeholder="john@example.com" className="input-field" autoComplete="off" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><label className={L}>National ID</label><input type="text" value={form.nationalId} onChange={handleChange('nationalId')} placeholder="42101-1234567-1" className="input-field" /></div>
              <div><label className={L}>Date of Birth</label><input type="date" value={form.dateOfBirth} onChange={handleChange('dateOfBirth')} className="input-field" /></div>
            </div>
            <div className="rounded-xl p-3 text-xs bg-amber-50 border border-amber-200 text-amber-700">
              After registration, an admin must verify your account before you can vote.
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3">
              {loading ? <span className="flex items-center gap-2"><svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg>Registering...</span>
                : <><UserPlus size={15} /> Create Account</>}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
