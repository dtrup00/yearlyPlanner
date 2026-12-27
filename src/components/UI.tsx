import type { LucideIcon } from 'lucide-react';
import { ArrowUpRight, Inbox } from 'lucide-react';
import type { CSSProperties, ReactNode } from 'react';

export function ProgressBar({ value, color = '#79c9a5', className = '' }: { value: number; color?: string; className?: string }) {
  const progress = Math.max(0, Math.min(100, value));
  return (
    <div className={`progress-track ${className}`} role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
      <div className="progress-fill" style={{ width: `${progress}%`, backgroundColor: color }} />
    </div>
  );
}

interface StatCardProps {
  label: string;
  value: string;
  detail: string;
  icon: LucideIcon;
  tone?: 'mint' | 'blue' | 'purple' | 'amber';
  trend?: string;
}

export function StatCard({ label, value, detail, icon: Icon, tone = 'mint', trend }: StatCardProps) {
  return (
    <article className="stat-card">
      <div className={`stat-icon ${tone}`}><Icon size={19} strokeWidth={1.8} /></div>
      <div className="stat-copy">
        <span className="stat-label">{label}</span>
        <strong>{value}</strong>
        <span className="stat-detail">{trend && <span className="positive"><ArrowUpRight size={12} />{trend}</span>}{detail}</span>
      </div>
    </article>
  );
}

export function SectionHeading({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="section-heading">
      <div>
        <h2>{title}</h2>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function EmptyState({ title, description, action, icon: Icon = Inbox }: { title: string; description: string; action?: ReactNode; icon?: LucideIcon }) {
  return (
    <div className="empty-state">
      <div className="empty-icon"><Icon size={24} /></div>
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </div>
  );
}

export function ColorDot({ color, style }: { color: string; style?: CSSProperties }) {
  return <span className="color-dot" style={{ backgroundColor: color, ...style }} />;
}
