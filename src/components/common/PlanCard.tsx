import React from 'react';
import { ArrowRight, type LucideIcon } from 'lucide-react';

interface PlanCardProps {
  label: string;
  title: string;
  description: string;
  icon: LucideIcon;
  tag?: string;
  /** Shown before the count, for example "Easy to Medium". */
  level: string;
  solved: number;
  total: number;
  onOpen: () => void;
}

/** Card for a set of problems, with its progress. Used for SQL tracks and SQL 50 levels. */
export const PlanCard: React.FC<PlanCardProps> = ({ label, title, description, icon: Icon, tag, level, solved, total, onOpen }) => (
  <button onClick={onOpen} className="nb-card nb-card-hover text-left flex flex-col overflow-hidden">
    <div className="nb-head">
      <span className="truncate">{label}</span>
      <span className="text-xs">{total} Qs</span>
    </div>
    <div className="p-6 flex-1 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <span className="w-10 h-10 flex items-center justify-center" style={{ background: 'var(--color-card-3)', borderRadius: 'var(--radius-md)' }}>
          <Icon className="w-5 h-5 nb-accent" />
        </span>
        {tag && <span className="nb-tag">{tag}</span>}
      </div>
      <h2 className="font-display text-xl leading-tight nb-text">{title}</h2>
      <p className="text-sm font-medium line-clamp-3 leading-relaxed nb-muted">{description}</p>
      <div className="mt-auto space-y-3 pt-2">
        <div className="nb-progress !h-3">
          <span style={{ width: `${total ? Math.round((solved / total) * 100) : 0}%` }} />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium nb-muted">
            {level} · {solved}/{total}
          </span>
          <span className="nb-btn nb-btn-primary nb-btn-sm">
            Open <ArrowRight className="w-3 h-3" />
          </span>
        </div>
      </div>
    </div>
  </button>
);
