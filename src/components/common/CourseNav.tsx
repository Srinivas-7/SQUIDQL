import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronRight, FileText, Folder, Search } from 'lucide-react';
import type { Difficulty } from '../../types';
import './course.css';

export interface CourseItem { key: string; title: string; done: boolean }
export interface CourseGroup { id: string; name: string; hint?: string; done: number; total: number; /** Left out when the folder does not open. */ items?: CourseItem[] }

const TONES = ['blue', 'violet', 'green', 'yellow', 'teal', 'red'];

interface CourseNavProps {
  title: string;
  count: string;
  groups: CourseGroup[];
  /** The group on screen, and the item in it when one is open. */
  group: string;
  current?: string;
  done: number;
  total: number;
  /** Set when a folder is a page of its own. Otherwise a folder only opens and closes. */
  onGroup?: (id: string) => void;
  onItem?: (key: string, group: string) => void;
}

/** The left panel: folders with their lessons or problems, and the total progress. */
export const CourseNav: React.FC<CourseNavProps> = ({ title, count, groups, group, current, done, total, onGroup, onItem }) => {
  const [open, setOpen] = useState(() => new Set([group]));
  const [shownGroup, setShownGroup] = useState(group);
  if (shownGroup !== group) {
    setShownGroup(group);
    setOpen(new Set([...open, group]));
  }

  const clickFolder = (id: string) => {
    const next = new Set(open);
    if (onGroup && id !== group) {
      next.add(id);
      onGroup(id);
    } else if (!next.delete(id)) next.add(id);
    setOpen(next);
  };

  return (
    <nav className="cs-course" aria-label={title}>
      <header><Folder size={18} fill="currentColor" aria-hidden="true" /><h2>{title}</h2><span>{count}</span></header>
      <div className="cs-tree">
        {groups.map((g, n) => (
          <section key={g.id} className={`vz-${TONES[n % TONES.length]}`}>
            <button className="cs-folder" aria-expanded={g.items && open.has(g.id)} aria-current={onGroup && !current && g.id === group ? 'true' : undefined} onClick={() => clickFolder(g.id)} title={g.hint}>
              {g.items && <ChevronRight className="cs-chevron" size={15} aria-hidden="true" />}<Folder size={18} aria-hidden="true" />
              <span>{String(n + 1).padStart(2, '0')}. {g.name}</span><small>{g.done}/{g.total}</small>
            </button>
            {g.items && open.has(g.id) && (
              <ul>
                {g.items.map((i) => (
                  <li key={i.key}>
                    <button onClick={() => onItem?.(i.key, g.id)} aria-current={g.id === group && i.key === current ? 'true' : undefined}>
                      {i.done ? <Check size={14} aria-label="Done" /> : <FileText size={14} aria-hidden="true" />}<span>{i.title}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
      <footer>
        <p><span>Progress</span><span>{done} / {total}</span></p>
        <div className="nb-progress"><span style={{ width: `${(done / total) * 100}%` }} /></div>
      </footer>
    </nav>
  );
};

interface TimelineProps {
  title: string;
  note: string;
  steps: { label: string; past: boolean }[];
  current: number;
  onPick: (n: number) => void;
}

/** Numbered circles on a line. It scrolls sideways to keep the current one in view. */
export const Timeline: React.FC<TimelineProps> = ({ title, note, steps, current, onPick }) => {
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const item = list.current?.children[current] as HTMLElement | undefined;
    if (item) list.current!.scrollTo({ left: item.offsetLeft - (list.current!.clientWidth - item.clientWidth) / 2, behavior: 'smooth' });
  }, [current]);
  return (
    <section className="cs-steps" aria-label={title}>
      <header><h2>{title}</h2><span>{note}</span></header>
      <ol ref={list}>
        {steps.map((s, n) => (
          <li key={n} className={s.past ? 'is-past' : ''}>
            <button onClick={() => onPick(n)} aria-current={n === current ? 'step' : undefined}><i>{n + 1}</i><span>{s.label}</span></button>
          </li>
        ))}
      </ol>
    </section>
  );
};

/** Checklist in the lower right panel. */
export const Checklist: React.FC<{ title: string; items: { text: string; done: boolean }[] }> = ({ title, items }) => (
  <section className="cs-panel cs-learn">
    <header><span>{title}</span></header>
    <ul>
      {items.map((i) => <li key={i.text} className={i.done ? 'is-done' : ''}><i><Check size={12} aria-hidden="true" /></i>{i.text}</li>)}
    </ul>
  </section>
);

export type DifficultyFilter = 'All' | Difficulty;

interface ProblemFilterProps {
  query: string;
  difficulty: DifficultyFilter;
  placeholder: string;
  onQuery: (q: string) => void;
  onDifficulty: (d: DifficultyFilter) => void;
}

export const ProblemFilter: React.FC<ProblemFilterProps> = ({ query, difficulty, placeholder, onQuery, onDifficulty }) => (
  <div className="cs-filter">
    <label>
      <Search size={16} aria-hidden="true" />
      <input type="search" value={query} onChange={(e) => onQuery(e.target.value)} placeholder={placeholder} aria-label={placeholder} className="nb-input !pl-10" />
    </label>
    <div role="group" aria-label="Difficulty">
      {(['All', 'Easy', 'Medium', 'Hard'] as const).map((d) => (
        <button key={d} aria-pressed={difficulty === d} onClick={() => onDifficulty(d)} className="nb-tab">{d}</button>
      ))}
    </div>
  </div>
);
