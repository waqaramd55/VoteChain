import { useState } from 'react';
import { PlusCircle, Calendar, FileText, AlignLeft } from 'lucide-react';
import { electionsApi } from '../api';
import toast from 'react-hot-toast';

interface CreateElectionPageProps { onNavigate: (page: string) => void; }

export default function CreateElectionPage({ onNavigate }: CreateElectionPageProps) {
  const [form, setForm] = useState({ title: '', description: '', startDate: '', endDate: '' });
  const [loading, setLoading] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.startDate || !form.endDate) { toast.error('Title, start date, and end date are required'); return; }
    if (new Date(form.endDate) <= new Date(form.startDate)) { toast.error('End date must be after start date'); return; }
    setLoading(true);
    try {
      const res = await electionsApi.create({ title: form.title, description: form.description, startDate: form.startDate.slice(0, 16), endDate: form.endDate.slice(0, 16) });
      toast.success(`Election created (ID: ${res.id})`);
      onNavigate('manage-elections');
    } catch (err: any) { toast.error(err.message || 'Failed to create election'); } finally { setLoading(false); }
  };

  const L = "block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5";

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Create Election</h1>
        <p className="text-slate-500 text-sm mt-1">Set up a new election for voters to participate in</p>
      </div>

      <div className="glass-card p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className={L + " flex items-center gap-1.5"}><FileText size={12} /> Election Title *</label>
            <input type="text" value={form.title} onChange={set('title')} placeholder="e.g. Student Council Election 2025" className="input-field" />
          </div>
          <div>
            <label className={L + " flex items-center gap-1.5"}><AlignLeft size={12} /> Description</label>
            <textarea value={form.description} onChange={set('description')} placeholder="Brief description of the election..." rows={3} className="input-field resize-none" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={L + " flex items-center gap-1.5"}><Calendar size={12} /> Start Date & Time *</label>
              <input type="datetime-local" value={form.startDate} onChange={set('startDate')} className="input-field" />
            </div>
            <div>
              <label className={L + " flex items-center gap-1.5"}><Calendar size={12} /> End Date & Time *</label>
              <input type="datetime-local" value={form.endDate} onChange={set('endDate')} className="input-field" />
            </div>
          </div>
          <div className="rounded-xl p-4 bg-violet-50 border border-violet-100 text-xs text-violet-700">
            <span className="font-semibold">Next steps:</span> After creating the election, go to <strong>Manage Elections</strong> to add candidates, then set the status to <strong>Active</strong> when ready.
          </div>
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={() => onNavigate('manage-elections')} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? <span className="flex items-center gap-2"><svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg>Creating...</span>
                : <><PlusCircle size={15} /> Create Election</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
