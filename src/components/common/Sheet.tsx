import React, { useEffect, useRef } from 'react';
import { ArrowRight, ChevronRight, CircleCheck, Search } from 'lucide-react';
import { CHALLENGE_DAYS, PER_DAY, challengeDay, solvedOn } from '../../services/challenge';
import type { Difficulty, UserProgress } from '../../types';
import './sheet.css';

const LEVELS = ['Easy', 'Medium', 'Hard'] as const;
export type DifficultyFilter = 'All' | Difficulty;

/* ---------------------------------- Page ---------------------------------- */

interface SheetPageProps {
  progress: UserProgress;
  onChallenge: () => void;
  /** The first problem that is not solved yet. */
  next?: { title: string; note: string; open: () => void };
  children: React.ReactNode;
}

/** A page with a right rail: the challenge and the next problem. */
export const SheetPage: React.FC<SheetPageProps> = ({ progress, onChallenge, next, children }) => {
  const day = challengeDay(progress);
  return (
    <div className="sh">
      <div className="sh-main">{children}</div>
      <aside className="sh-rail" aria-label="What to do next">
        <section className="sh-card sh-days">
          <small>{CHALLENGE_DAYS}-day challenge</small>
          <h2>{day ? `Day ${day}. Keep going.` : 'Five problems a day.'}</h2>
          <p>{day ? `${solvedOn(progress, day)} of ${PER_DAY} done today.` : `The whole DSA sheet in ${CHALLENGE_DAYS} days.`}</p>
          <span className="sh-dots" aria-hidden="true">
            {Array.from({ length: CHALLENGE_DAYS }, (_, i) => <i key={i} className={solvedOn(progress, i + 1) === PER_DAY ? 'is-full' : i + 1 === day ? 'is-today' : ''} />)}
          </span>
          <button className="nb-btn nb-btn-white" onClick={onChallenge}>{day ? 'Continue challenge' : 'Start challenge'} <ArrowRight className="go" size={14} aria-hidden="true" /></button>
        </section>
        {next && (
          <section className="sh-card sh-next">
            <small>Up next</small>
            <h2>{next.title}</h2>
            <p>{next.note}</p>
            <button className="nb-btn" onClick={next.open} aria-label={`Solve ${next.title}`}>Solve</button>
          </section>
        )}
      </aside>
    </div>
  );
};

/* --------------------------------- Header --------------------------------- */

interface SheetHeadProps {
  /** Pages above this one. */
  crumbs: { label: string; open?: () => void }[];
  title: string;
  about: string;
  problems: { difficulty: Difficulty; done: boolean }[];
  children?: React.ReactNode;
}

export const SheetHead: React.FC<SheetHeadProps> = ({ crumbs, title, about, problems, children }) => {
  const done = problems.filter((p) => p.done).length;
  return (
    <header className="sh-head">
      <div>
        <nav className="sh-crumbs" aria-label="Breadcrumb">
          {crumbs.map((c) => <React.Fragment key={c.label}>{c.open ? <button onClick={c.open}>{c.label}</button> : <span>{c.label}</span>}<i aria-hidden="true">/</i></React.Fragment>)}
          <b aria-current="page">{title}</b>
        </nav>
        <h1>{title}</h1>
        <p>{about}</p>
        {children && <div className="sh-facts">{children}</div>}
      </div>
      <section className="sh-card sh-progress" aria-label="Your progress">
        <p><b>{done}</b> / {problems.length}</p>
        <div className="nb-progress"><span style={{ width: `${(done / problems.length) * 100}%` }} /></div>
        <dl>
          {LEVELS.map((l) => {
            const of = problems.filter((p) => p.difficulty === l);
            return <div key={l}><dt>{l}</dt><dd>{of.filter((p) => p.done).length} / {of.length}</dd></div>;
          })}
        </dl>
      </section>
    </header>
  );
};

interface ProblemFilterProps {
  query: string;
  difficulty: DifficultyFilter;
  placeholder: string;
  /** How many problems the list shows. */
  count: number;
  onQuery: (q: string) => void;
  onDifficulty: (d: DifficultyFilter) => void;
}

export const ProblemFilter: React.FC<ProblemFilterProps> = ({ query, difficulty, placeholder, count, onQuery, onDifficulty }) => (
  <div className="sh-filter">
    <label>
      <Search size={14} aria-hidden="true" />
      <input type="search" value={query} onChange={(e) => onQuery(e.target.value)} placeholder={placeholder} aria-label={placeholder} className="nb-input" />
    </label>
    <span aria-live="polite">{count} {count === 1 ? 'problem' : 'problems'}</span>
    <div role="group" aria-label="Difficulty" className="nb-segment">
      {(['All', ...LEVELS] as const).map((d) => <button key={d} aria-pressed={difficulty === d} onClick={() => onDifficulty(d)}>{d}</button>)}
    </div>
  </div>
);

/* ---------------------------------- Rows ---------------------------------- */

interface TopicRowProps {
  name: string;
  done: number;
  total: number;
  onOpen: () => void;
  /** Set when the row opens in place. */
  open?: boolean;
  children?: React.ReactNode;
}

/** One topic or track: a bar with its progress. */
export const TopicRow: React.FC<TopicRowProps> = ({ name, done, total, onOpen, open, children }) => {
  const row = useRef<HTMLLIElement>(null);
  // Coming back from a problem shows the topic it belongs to.
  const openAtFirst = useRef(open);
  useEffect(() => {
    if (openAtFirst.current) row.current?.scrollIntoView({ block: 'nearest' });
  }, []);
  return (
  <li ref={row} className={`sh-topic ${open ? 'is-open' : ''} ${done === total ? 'is-done' : ''}`}>
    <button onClick={onOpen} aria-expanded={open}>
      <span>{name}</span>
      <span className="nb-progress" aria-hidden="true"><span style={{ width: `${(done / total) * 100}%` }} /></span>
      <small>{done} / {total}</small>
      <ChevronRight size={16} aria-hidden="true" />
    </button>
    {open && children}
  </li>
  );
};

export interface ProblemRow { key: string | number; number: number; title: string; difficulty: Difficulty; done: boolean; topics?: string[]; open: () => void; action?: React.ReactNode }
export interface ProblemGroup { name?: string; note?: string; rows: ProblemRow[] }

/** Problems in a table, with an optional heading row above each group. */
export const ProblemTable: React.FC<{ groups: ProblemGroup[]; action?: string; bare?: boolean }> = ({ groups, action, bare }) => {
  const topics = groups.some((g) => g.rows.some((r) => r.topics?.length));
  const columns = 2 + (topics ? 1 : 0) + (action ? 1 : 0);
  if (groups.length === 0) return <p className="sh-empty">No problems match your search.</p>;
  return (
    <div className={`sh-table ${bare ? 'is-bare' : ''}`}>
      <table>
        <thead><tr><th scope="col">Problem</th><th scope="col">Difficulty</th>{topics && <th scope="col" className="sh-wide">Topics</th>}{action && <th scope="col">{action}</th>}</tr></thead>
        {groups.map((g, n) => (
          <tbody key={g.name ?? n}>
            {g.name && <tr className="sh-group"><th scope="rowgroup" colSpan={columns}>{g.name}{g.note && <span>{g.note}</span>}</th></tr>}
            {g.rows.map((r) => (
              <tr key={r.key} className={r.done ? 'is-done' : ''} onClick={r.open}>
                <td><CircleCheck size={14} aria-hidden="true" /><button>{r.number}. {r.title}{r.done && <span className="sr-only"> (solved)</span>}</button></td>
                <td><span className={`nb-diff nb-diff-${r.difficulty.toLowerCase()}`}>{r.difficulty}</span></td>
                {topics && <td className="sh-wide">{r.topics?.[0] && <span className="nb-tag">{r.topics[0]}</span>}{r.topics && r.topics.length > 1 && <small title={r.topics.slice(1).join(', ')}>+ {r.topics.length - 1} more</small>}</td>}
                {action && <td onClick={(e) => e.stopPropagation()}>{r.action}</td>}
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </div>
  );
};
