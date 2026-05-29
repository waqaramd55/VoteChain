import { useState } from 'react';
import { ShieldCheck, Play, CheckCircle2, XCircle, Lock } from 'lucide-react';
import { blockchainApi } from '../api';
import toast from 'react-hot-toast';

export default function IntegrityPage() {
  const [result, setResult] = useState<{ valid: boolean; message: string } | null>(null);
  const [loading, setLoading] = useState(false);

  const runVerification = async () => {
    setLoading(true); setResult(null);
    try {
      const res = await blockchainApi.verify(); setResult(res);
      if (res.valid) toast.success('Blockchain integrity verified!');
      else toast.error('Blockchain integrity compromised!');
    } catch (err: any) { toast.error(err.message || 'Verification failed'); } finally { setLoading(false); }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Verify Blockchain Integrity</h1>
        <p className="text-slate-500 text-sm mt-1">Run a full chain verification to detect any tampering or corruption.</p>
      </div>

      <div className="glass-card p-6">
        <h2 className="text-sm font-semibold text-slate-700 mb-4 flex items-center gap-2"><Lock size={14} className="text-violet-600" /> How Blockchain Integrity Works</h2>
        <div className="space-y-3">
          {[
            { step: '1', title: 'Hash Verification',  desc: "Each block's stored hash is recalculated from its data. Any mismatch indicates tampering." },
            { step: '2', title: 'Chain Linkage',      desc: "Each block's previousHash must match the currentHash of the block before it." },
            { step: '3', title: 'Proof of Work',      desc: 'Each block was mined with a nonce that produces a hash meeting the difficulty target.' },
          ].map(item => (
            <div key={item.step} className="flex gap-4 p-3 rounded-xl bg-slate-50 border border-slate-100">
              <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                   style={{ background: 'linear-gradient(135deg,#7c3aed,#4f46e5)' }}>{item.step}</div>
              <div>
                <div className="text-sm font-semibold text-slate-700">{item.title}</div>
                <div className="text-xs text-slate-500 mt-0.5">{item.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="glass-card p-8 text-center">
        <div className={`w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center transition-all ${
          result === null ? 'bg-violet-100' : result.valid ? 'bg-emerald-100' : 'bg-red-100'
        }`}>
          {loading ? (
            <svg className="animate-spin h-8 w-8 text-violet-600" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
            </svg>
          ) : result === null ? <ShieldCheck size={32} className="text-violet-600" />
            : result.valid ? <CheckCircle2 size={32} className="text-emerald-600" />
            : <XCircle size={32} className="text-red-500" />}
        </div>

        {result && (
          <div className={`mb-6 p-4 rounded-xl border ${result.valid ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'}`}>
            <p className={`font-bold text-lg ${result.valid ? 'text-emerald-700' : 'text-red-600'}`}>
              {result.valid ? '✓ Blockchain is VALID' : '✗ Blockchain COMPROMISED'}
            </p>
            <p className="text-sm text-slate-500 mt-1">{result.message}</p>
          </div>
        )}

        <button onClick={runVerification} disabled={loading} className="btn-primary px-8 py-3">
          {loading ? <span className="flex items-center gap-2"><svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg>Verifying all blocks...</span>
            : <><Play size={15} /> Run Integrity Check</>}
        </button>
        <p className="text-xs text-slate-400 mt-3">Checks every block in the chain against its stored hash and chain linkage.</p>
      </div>
    </div>
  );
}
