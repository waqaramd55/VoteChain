import { useState } from 'react';
import { ShieldCheck, Search, CheckCircle2, XCircle, ClipboardPaste, Calendar, Vote } from 'lucide-react';
import { votesApi } from '../api';
import toast from 'react-hot-toast';

interface VerifyResult { valid: boolean; message: string; election?: string; votedAt?: string; }

export default function VerifyVotePage() {
  const [receipt, setReceipt] = useState('');
  const [result, setResult] = useState<VerifyResult | null>(null);
  const [loading, setLoading] = useState(false);

  const verify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!receipt.trim()) { toast.error('Please enter a receipt code'); return; }
    setLoading(true); setResult(null);
    try { setResult(await votesApi.verify(receipt.trim())); }
    catch (err: any) { toast.error(err.message || 'Verification failed'); } finally { setLoading(false); }
  };

  const paste = async () => {
    try { setReceipt((await navigator.clipboard.readText()).trim()); toast.success('Pasted'); }
    catch { toast.error('Could not read clipboard'); }
  };

  return (
    <div className="space-y-6 max-w-xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Verify Your Vote</h1>
        <p className="text-slate-500 text-sm mt-1">Enter your receipt code to confirm your vote was recorded on the blockchain.</p>
      </div>

      <div className="glass-card p-5" style={{ background: 'rgba(124,58,237,0.04)', borderColor: 'rgba(124,58,237,0.15)' }}>
        <h3 className="text-sm font-semibold text-violet-700 mb-3 flex items-center gap-2"><ShieldCheck size={15} /> How Vote Verification Works</h3>
        <ul className="space-y-2 text-sm text-slate-500">
          {['When you cast a vote, a unique receipt code is generated.', 'Your vote is stored as a block in the blockchain — tamper-proof and permanent.', 'Enter your receipt code here to confirm it exists in the system.'].map((text, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="text-violet-500 font-bold mt-0.5">{i + 1}.</span>{text}
            </li>
          ))}
        </ul>
      </div>

      <div className="glass-card p-6">
        <form onSubmit={verify} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Receipt Code</label>
            <div className="relative">
              <input type="text" value={receipt} onChange={e => { setReceipt(e.target.value); setResult(null); }}
                placeholder="Paste your 32-character receipt code..." className="input-field pr-24 font-mono text-sm" />
              <button type="button" onClick={paste}
                className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 text-xs text-slate-400 hover:text-violet-600 px-2 py-1 rounded-lg hover:bg-violet-50 transition-colors">
                <ClipboardPaste size={12} /> Paste
              </button>
            </div>
          </div>
          <button type="submit" disabled={loading || !receipt.trim()} className="btn-primary w-full justify-center py-3">
            {loading ? <span className="flex items-center gap-2"><svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg>Verifying...</span>
              : <><Search size={15} /> Verify Receipt</>}
          </button>
        </form>

        {result && (
          <div className={`mt-5 p-4 rounded-xl border ${result.valid ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'}`}>
            <div className="flex items-start gap-3">
              {result.valid ? <CheckCircle2 size={18} className="text-emerald-600 flex-shrink-0 mt-0.5" /> : <XCircle size={18} className="text-red-500 flex-shrink-0 mt-0.5" />}
              <div className="flex-1">
                <p className={`font-semibold text-sm ${result.valid ? 'text-emerald-700' : 'text-red-600'}`}>
                  {result.valid ? '✓ Vote Verified' : 'Receipt Not Found'}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">{result.message}</p>
                {result.valid && result.election && (
                  <div className="mt-2 space-y-1">
                    <div className="flex items-center gap-2 text-xs text-slate-600"><Vote size={11} className="text-violet-500" /><span>Election: <strong>{result.election}</strong></span></div>
                    {result.votedAt && <div className="flex items-center gap-2 text-xs text-slate-600"><Calendar size={11} className="text-violet-500" /><span>Voted at: {new Date(result.votedAt).toLocaleString()}</span></div>}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
