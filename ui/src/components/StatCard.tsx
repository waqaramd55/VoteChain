import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  color: 'indigo' | 'green' | 'amber' | 'red' | 'purple';
  sub?: string;
}

const colorMap = {
  indigo: { grad: 'linear-gradient(135deg,#4f46e5,#6366f1)', bg: '#dbeafe', iconColor: '#3b82f6', sparkColor: '#3b82f6' },
  green:  { grad: 'linear-gradient(135deg,#059669,#10b981)', bg: '#d1fae5', iconColor: '#10b981', sparkColor: '#10b981' },
  amber:  { grad: 'linear-gradient(135deg,#d97706,#f59e0b)', bg: '#fef3c7', iconColor: '#f59e0b', sparkColor: '#f59e0b' },
  red:    { grad: 'linear-gradient(135deg,#dc2626,#ef4444)', bg: '#fee2e2', iconColor: '#ef4444', sparkColor: '#ef4444' },
  purple: { grad: 'linear-gradient(135deg,#7c3aed,#a855f7)', bg: '#ede9fe', iconColor: '#7c3aed', sparkColor: '#7c3aed' },
};

export default function StatCard({ label, value, icon: Icon, color, sub }: StatCardProps) {
  const c = colorMap[color];
  return (
    <div className="card p-4">
      <div className="mb-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: c.bg }}>
          <Icon size={18} style={{ color: c.iconColor }} />
        </div>
      </div>
      <div className="text-2xl font-bold text-slate-800">{value}</div>
      <div className="text-sm font-medium text-slate-700 mt-0.5">{label}</div>
      {sub && <div className="text-xs text-slate-400 mt-0.5">{sub}</div>}
    </div>
  );
}
