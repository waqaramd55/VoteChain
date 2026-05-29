import { useEffect, useState } from 'react';
import { Vote, Play, Square, Plus, Users, BarChart3 } from 'lucide-react';
import { electionsApi } from '../api';
import type { Election, Candidate } from '../types';
import Modal from '../components/Modal';
import toast from 'react-hot-toast';

interface ManageElectionsPageProps { onNavigate: (page: string) => void; }

export default function ManageElectionsPage({ onNavigate }: ManageElectionsPageProps) {
  const [elections, setElections] = useState<Election[]>([]);
  const [loading, setLoading] = useState(true);
  const [addCandModal, setAddCandModal] = useState<Election | null>(null);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [candForm, setCandForm] = useState({ name: '', party: '', description: '' });
  const [saving, setSaving] = useState(false);

  const load = () => { setLoading(true); electionsApi.getAll().then(setElections).catch(console.error).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, []);

  const openCandidates = async (election: Election) => {
    setAddCandModal(election); setCandForm({ name: '', party: '', description: '' });
    setCandidates(await electionsApi.getCandidates(election.id));
  };

  const addCandidate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addCandModal || !candForm.name.trim()) { toast.error('Candidate name is required'); return; }
    setSaving(true);
    try {
      await electionsApi.addCandidate(addCandModal.id, { name: candForm.name, party: candForm.party || 'Independent', description: candForm.description });
      toast.success('Candidate added');
      setCandForm({ name: '', party: '', description: '' });
      setCandidates(await electionsApi.getCandidates(addCandModal.id));
    } catch (err: any) { toast.error(err.message || 'Failed'); } finally { setSaving(false); }
  };

  const updateStatus = async (id: number, status: string) => {
    try { await electionsApi.updateStatus(id, status); toast.success(`Election set to ${status}`); load(); }
    catch (err: any) { toast.error(err.message || 'Failed'); }
  };

  const L = "block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Manage Elections</h1>
          <p className="text-slate-500 text-sm mt-1">Control election status and candidates</p>
        </div>
        <button onClick={() => onNavigate('create-election')} className="btn-primary"><Plus size={15} /> New Election</button>
      </div>

      {loading ? (
        <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="glass-card p-6 animate-pulse h-24" />)}</div>
      ) : elections.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <Vote size={36} className="mx-auto mb-3 text-slate-300" />
          <p className="text-slate-500 mb-4">No elections created yet.</p>
          <button onClick={() => onNavigate('create-election')} className="btn-primary"><Plus size={15} /> Create Election</button>
        </div>
      ) : (
        <div className="space-y-3">
          {elections.map(election => (
            <div key={election.id} className="glass-card p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={election.status === 'ACTIVE' ? 'badge-active' : election.status === 'PENDING' ? 'badge-pending' : 'badge-closed'}>{election.status}</span>
                    <span className="text-xs text-slate-400">ID #{election.id}</span>
                  </div>
                  <h3 className="font-semibold text-slate-700">{election.title}</h3>
                  {election.description && <p className="text-xs text-slate-400 mt-1 line-clamp-1">{election.description}</p>}
                  <p className="text-xs text-slate-400 mt-2">{new Date(election.startDate).toLocaleString()} → {new Date(election.endDate).toLocaleString()}</p>
                </div>
                <div className="flex flex-wrap gap-2 flex-shrink-0">
                  <button onClick={() => openCandidates(election)} className="btn-secondary text-xs px-3 py-1.5"><Users size={12} /> Candidates</button>
                  <button onClick={() => onNavigate('results')} className="btn-secondary text-xs px-3 py-1.5"><BarChart3 size={12} /> Results</button>
                  {election.status === 'PENDING' && <button onClick={() => updateStatus(election.id, 'ACTIVE')} className="btn-success text-xs px-3 py-1.5"><Play size={12} /> Activate</button>}
                  {election.status === 'ACTIVE' && <button onClick={() => updateStatus(election.id, 'CLOSED')} className="btn-danger text-xs px-3 py-1.5"><Square size={12} /> Close</button>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {addCandModal && (
        <Modal title={`Candidates — ${addCandModal.title}`} onClose={() => setAddCandModal(null)} size="lg">
          {candidates.length > 0 && (
            <div className="mb-5">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Registered ({candidates.length})</p>
              <div className="space-y-2 max-h-44 overflow-y-auto">
                {candidates.map((c, i) => (
                  <div key={c.id} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                         style={{ background: 'linear-gradient(135deg,#7c3aed,#4f46e5)' }}>{i + 1}</div>
                    <div>
                      <div className="text-sm font-medium text-slate-700">{c.name}</div>
                      <div className="text-xs text-slate-400">{c.party}</div>
                    </div>
                    <div className="ml-auto text-xs text-slate-400">{c.voteCount} votes</div>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="pt-4" style={{ borderTop: candidates.length > 0 ? '1px solid rgba(124,58,237,0.08)' : 'none' }}>
            <p className="text-sm font-semibold text-slate-700 mb-3">Add New Candidate</p>
            <form onSubmit={addCandidate} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div><label className={L}>Name *</label><input type="text" value={candForm.name} onChange={e => setCandForm(f => ({ ...f, name: e.target.value }))} placeholder="Candidate name" className="input-field" /></div>
                <div><label className={L}>Party</label><input type="text" value={candForm.party} onChange={e => setCandForm(f => ({ ...f, party: e.target.value }))} placeholder="Party name" className="input-field" /></div>
              </div>
              <div><label className={L}>Description</label><input type="text" value={candForm.description} onChange={e => setCandForm(f => ({ ...f, description: e.target.value }))} placeholder="Brief description" className="input-field" /></div>
              <div className="flex justify-end gap-2 pt-1">
                <button type="button" onClick={() => setAddCandModal(null)} className="btn-secondary">Done</button>
                <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Adding...' : <><Plus size={13} /> Add Candidate</>}</button>
              </div>
            </form>
          </div>
        </Modal>
      )}
    </div>
  );
}
