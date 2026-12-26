import React from 'react';
import type { NavPage } from './Navbar';

const TABS = [
  { page: 'resources', label: 'Tracks' },
  { page: 'questions', label: 'Problems' },
] as const;

interface SqlTabsProps {
  active: (typeof TABS)[number]['page'];
  onNavigate: (page: NavPage) => void;
}

/** Switches between the two pages of the SQL section. */
export const SqlTabs: React.FC<SqlTabsProps> = ({ active, onNavigate }) => (
  <div role="tablist" aria-label="SQL Practice" className="flex items-center gap-2">
    {TABS.map((t) => (
      <button key={t.page} role="tab" aria-selected={active === t.page} onClick={() => onNavigate(t.page)} className="nb-tab">
        {t.label}
      </button>
    ))}
  </div>
);
