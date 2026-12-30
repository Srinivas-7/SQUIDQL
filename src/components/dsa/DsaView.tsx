import React, { lazy, Suspense, useEffect, useState } from 'react';
import { ArrowLeft, Clock, ExternalLink, ListOrdered } from 'lucide-react';
import { DSA_PATTERNS, DSA_SLUGS, type DsaPattern } from '../../data/dsa';
import { cameFromChallenge } from '../../services/challenge';
import { isStudied } from '../../services/storage';
import type { UserProgress } from '../../types';
import { ProblemFilter, type DifficultyFilter } from '../common/CourseNav';
import { TopicCard } from '../common/TopicCard';

// Loaded when a problem is opened: it brings the code editor and all test cases.
const DsaWorkspace = lazy(() => import('./DsaWorkspace').then((m) => ({ default: m.DsaWorkspace })));

interface DsaViewProps {
  progress: UserProgress;
  onMark: (key: string, done: boolean) => void;
  /** Back to the 40-day challenge, for a problem that was opened there. */
  onChallenge: () => void;
}

const TONES = ['blue', 'violet', 'green', 'yellow', 'teal', 'red'];
const keyOf = (slug: string) => `dsa:${slug}`;

/** /dsa shows all topics, /dsa/topic/arrays one topic and /dsa/two-sum one problem. */
const readPath = () => {
  const [, , first, second] = window.location.pathname.toLowerCase().split('/');
  return {
    slug: DSA_SLUGS.find((s) => s === first),
    topic: first === 'topic' ? DSA_PATTERNS.find((p) => p.id === second)?.id : undefined,
  };
};

export const DsaView: React.FC<DsaViewProps> = ({ progress, onMark, onChallenge }) => {
  const isDone = (slug: string) => isStudied(progress, keyOf(slug));
  const doneIn = (p: DsaPattern) => p.problems.filter((x) => isDone(x.slug)).length;

  const [{ slug: active, topic }, setPlace] = useState(readPath);
  const [query, setQuery] = useState('');
  const [difficulty, setDifficulty] = useState<DifficultyFilter>('All');

  useEffect(() => {
    const onPopState = () => setPlace(readPath());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);
  /** `state` stays with the page in the browser history. */
  const go = (path: string, state: unknown = {}) => {
    window.history.pushState(state, '', path);
    setPlace(readPath());
    window.scrollTo({ top: 0, behavior: 'instant' });
  };
  const openProblem = (slug: string) => go(`/dsa/${slug}`);
  const openTopic = (id?: string) => {
    setQuery('');
    setDifficulty('All');
    go(id ? `/dsa/topic/${id}` : '/dsa');
  };

  const total = DSA_SLUGS.length;

  if (active) {
    const pattern = DSA_PATTERNS.find((p) => p.problems.some((x) => x.slug === active))!;
    const at = DSA_SLUGS.indexOf(active);
    // The next problem keeps the way back to the challenge.
    const step = (to: number) => (DSA_SLUGS[to] ? () => go(`/dsa/${DSA_SLUGS[to]}`, window.history.state) : undefined);
    const fromChallenge = cameFromChallenge();
    return (
      <Suspense fallback={<p className="p-10 text-center nb-muted">Loading…</p>}>
        <DsaWorkspace
          key={active}
          problem={pattern.problems.find((x) => x.slug === active)!}
          pattern={pattern}
          position={at + 1}
          total={total}
          solved={isDone(active)}
          onSolved={() => onMark(keyOf(active), true)}
          backLabel={fromChallenge ? 'Challenge' : 'Problems'}
          onBack={fromChallenge ? onChallenge : () => openTopic(pattern.id)}
          onPrev={step(at - 1)}
          onNext={step(at + 1)}
        />
      </Suspense>
    );
  }

  const at = DSA_PATTERNS.findIndex((p) => p.id === topic);
  const pattern: DsaPattern | undefined = DSA_PATTERNS[at];
  const solved = DSA_SLUGS.filter(isDone).length;

  const q = query.trim().toLowerCase();
  const filtering = q !== '' || difficulty !== 'All';
  const shown = (pattern ? [pattern] : DSA_PATTERNS)
    .map((p) => ({
      p,
      // The number is the place in the topic, so it stays the same in a search.
      problems: p.problems
        .map((x, i) => ({ ...x, number: i + 1 }))
        .filter((x) => (difficulty === 'All' || x.difficulty === difficulty) && (x.title.toLowerCase().includes(q) || (!pattern && p.name.toLowerCase().includes(q)))),
    }))
    .filter((x) => x.problems.length > 0);

  const filter = (
    <ProblemFilter query={query} difficulty={difficulty} placeholder={pattern ? 'Search this topic…' : 'Search all problems or topics…'} onQuery={setQuery} onDifficulty={setDifficulty} />
  );
  const rows = (
    <div className="cs-rows">
      {shown.length === 0 && <p className="cs-empty">No problems match your search.</p>}
      {shown.map(({ p, problems }) => (
        <React.Fragment key={p.id}>
          {!pattern && <h2>{p.name}</h2>}
          {problems.map((x) => {
            const done = isDone(x.slug);
            return (
              <div key={x.slug} className={`nb-row !cursor-default ${done ? 'nb-row-done' : ''}`}>
                <span className="w-6 shrink-0 text-xs font-medium nb-muted">{String(x.number).padStart(2, '0')}</span>
                <button onClick={() => openProblem(x.slug)} className="flex-1 min-w-0 text-left text-sm font-medium hover:underline underline-offset-4">{x.title}{done && <span className="sr-only"> (solved)</span>}</button>
                <a href={`https://leetcode.com/problems/${x.slug}/`} target="_blank" rel="noopener noreferrer" aria-label={`${x.title} on LeetCode`} className="flex items-center gap-1.5 shrink-0 text-xs font-medium nb-muted hover:underline underline-offset-4">
                  <span className="hidden sm:inline">LeetCode</span><ExternalLink className="w-3.5 h-3.5" />
                </a>
                <span className={`nb-diff nb-diff-${x.difficulty.toLowerCase()} min-w-[64px] justify-center shrink-0`}>{x.difficulty}</span>
              </div>
            );
          })}
        </React.Fragment>
      ))}
    </div>
  );

  if (!pattern) {
    return (
      <div className="cs is-topics">
        <div className="cs-main">
          <header className="cs-head">
            <div className="cs-title">
              <h1>DSA sheet</h1>
              <div className="tp-total">
                <span>{solved} of {total} solved</span>
                <div className="nb-progress"><span style={{ width: `${(solved / total) * 100}%` }} /></div>
              </div>
            </div>
            <div className="cs-under"><p>{DSA_PATTERNS.length} topics. Open one to see its problems.</p></div>
          </header>
          <section className="cs-list" aria-label={filtering ? 'Problems' : 'Topics'}>
            {filter}
            {filtering ? rows : (
              <div className="tp-grid">
                {DSA_PATTERNS.map((p, n) => (
                  <TopicCard key={p.id} name={p.name} problems={p.problems} number={n + 1} tone={TONES[n % TONES.length]} done={doneIn(p)} onOpen={() => openTopic(p.id)} />
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="cs is-single">
      <div className="cs-main">
        <header className="cs-head">
          <button onClick={() => openTopic()} className="nb-btn nb-btn-sm mb-3"><ArrowLeft className="w-3.5 h-3.5 stroke-[2.5]" /> All topics</button>
          <div className="cs-title">
            <h1>{at + 1}. {pattern.name}</h1>
            <p className="cs-chips">
              <span className="cs-chip vz-yellow"><Clock size={14} aria-hidden="true" /> {pattern.cost}</span>
              <span className="cs-chip vz-green"><ListOrdered size={14} aria-hidden="true" /> {doneIn(pattern)} of {pattern.problems.length} solved</span>
            </p>
          </div>
          <div className="cs-under"><p>{pattern.spot}</p></div>
        </header>
        <section className="cs-list" aria-label="Problems">
          {filter}
          {rows}
        </section>
      </div>
    </div>
  );
};
