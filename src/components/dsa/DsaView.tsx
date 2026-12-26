import React, { lazy, Suspense, useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { Check, ChevronDown, ExternalLink, Search } from 'lucide-react';
import { DSA_PATTERNS, DSA_SLUGS, DSA_WEEKS, type DsaPattern } from '../../data/dsa';
import { isStudied } from '../../services/storage';
import type { Difficulty, UserProgress } from '../../types';

// Loaded when a problem is opened: it brings the code editor and all test cases.
const DsaWorkspace = lazy(() => import('./DsaWorkspace').then((m) => ({ default: m.DsaWorkspace })));

interface DsaViewProps {
  progress: UserProgress;
  onToggle: (key: string) => void;
  onMark: (key: string, done: boolean) => void;
}

const keyOf = (slug: string) => `dsa:${slug}`;

/** /dsa/two-sum opens that problem. */
const slugFromPath = () => {
  const slug = window.location.pathname.toLowerCase().match(/^\/dsa\/([^/]+)/)?.[1];
  return slug && DSA_SLUGS.includes(slug) ? slug : null;
};

const Hint: React.FC<{ label: string; children: string }> = ({ label, children }) => (
  <div>
    <dt className="nb-label">{label}</dt>
    <dd className="text-sm leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>{children}</dd>
  </div>
);

export const DsaView: React.FC<DsaViewProps> = ({ progress, onToggle, onMark }) => {
  const isDone = (slug: string) => isStudied(progress, keyOf(slug));
  const doneIn = (p: DsaPattern) => p.problems.filter((x) => isDone(x.slug)).length;

  const [active, setActive] = useState(slugFromPath);
  useEffect(() => {
    const onPopState = () => setActive(slugFromPath());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);
  const openProblem = (slug: string | null) => {
    window.history.pushState({}, '', slug ? `/dsa/${slug}` : '/dsa');
    setActive(slug);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const [tab, setTab] = useState<'problems' | 'plan'>('problems');
  const [query, setQuery] = useState('');
  const [difficulty, setDifficulty] = useState<'All' | Difficulty>('All');
  // Start with the first unfinished pattern open.
  const [open, setOpen] = useState<string[]>(() => {
    const next = DSA_PATTERNS.find((p) => doneIn(p) < p.problems.length);
    return next ? [next.id] : [];
  });

  const total = DSA_SLUGS.length;
  const solved = DSA_SLUGS.filter(isDone).length;
  const pct = Math.round((solved / total) * 100);

  const q = query.trim().toLowerCase();
  const filtering = q !== '' || difficulty !== 'All';
  const shown = DSA_PATTERNS.map((pattern) => ({
    pattern,
    problems: pattern.problems.filter(
      (x) =>
        (difficulty === 'All' || x.difficulty === difficulty) &&
        (x.title.toLowerCase().includes(q) || pattern.name.toLowerCase().includes(q))
    ),
  })).filter((x) => x.problems.length > 0);

  const toggleOpen = (id: string) => setOpen((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));

  const goToPattern = (id: string) => {
    // Render the list first, so the pattern exists before we scroll to it.
    flushSync(() => {
      setTab('problems');
      setQuery('');
      setDifficulty('All');
      setOpen([id]);
    });
    document.getElementById(`dsa-${id}`)?.scrollIntoView({ behavior: 'instant' });
  };

  if (active) {
    const pattern = DSA_PATTERNS.find((p) => p.problems.some((x) => x.slug === active))!;
    const at = DSA_SLUGS.indexOf(active);
    const step = (to: number) => (DSA_SLUGS[to] ? () => openProblem(DSA_SLUGS[to]) : undefined);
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
          onBack={() => openProblem(null)}
          onPrev={step(at - 1)}
          onNext={step(at + 1)}
        />
      </Suspense>
    );
  }

  return (
    <div className="flex-1 py-8 sm:py-12 nb-page">
      <div className="max-w-4xl mx-auto px-5 sm:px-8 space-y-7">
        <section className="nb-card overflow-hidden">
          <div className="nb-head">
            <span>Pattern-wise roadmap</span>
            <span className="text-xs">
              {solved} / {total} solved
            </span>
          </div>
          <div className="p-5 sm:p-6 space-y-4">
            <h1 className="font-display text-2xl sm:text-[32px] leading-tight nb-text">DSA sheet</h1>
            <p className="text-base font-medium max-w-xl nb-muted">
              Learn to spot the pattern, then solve its problems here in the code editor or on LeetCode.
            </p>
            <div className="nb-progress">
              <span style={{ width: `${pct}%` }} />
            </div>
          </div>
        </section>

        <div role="tablist" aria-label="DSA" className="flex items-center gap-2">
          <button role="tab" aria-selected={tab === 'problems'} onClick={() => setTab('problems')} className="nb-tab">
            Problems
          </button>
          <button role="tab" aria-selected={tab === 'plan'} onClick={() => setTab('plan')} className="nb-tab">
            Study plan
          </button>
        </div>

        {tab === 'plan' ? (
          <div className="space-y-4">
            <p className="text-sm nb-muted">
              Ten weeks at three to four problems a day. Try each problem for 30 minutes before you look for help, and repeat the ones you missed at the weekend.
            </p>
            {DSA_WEEKS.map(({ week, core }) => (
              <section key={week} className="nb-card overflow-hidden">
                <div className="nb-head">
                  <span>Week {week}</span>
                  <span className="text-xs nb-muted text-right">{core}</span>
                </div>
                {DSA_PATTERNS.filter((p) => p.week === week).map((p) => {
                  const done = doneIn(p);
                  const complete = done === p.problems.length;
                  return (
                    <button key={p.id} onClick={() => goToPattern(p.id)} className="nb-row w-full text-left">
                      <span className="flex items-center gap-3 min-w-0">
                        <span className={`nb-check ${complete ? 'nb-check-on' : ''}`}>{complete && <Check className="w-3.5 h-3.5 stroke-[3]" />}</span>
                        <span className="text-sm font-medium">{p.name}</span>
                      </span>
                      <span className="text-xs nb-muted shrink-0">
                        {done} / {p.problems.length}
                      </span>
                    </button>
                  );
                })}
              </section>
            ))}
          </div>
        ) : (
          <>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
              <div className="relative flex-1 max-w-sm">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 z-10 nb-muted" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search problems or patterns…"
                  className="nb-input !pl-10"
                  aria-label="Search problems or patterns"
                />
              </div>
              <div role="group" aria-label="Difficulty" className="flex items-center gap-2 self-start sm:self-auto">
                {(['All', 'Easy', 'Medium', 'Hard'] as const).map((d) => (
                  <button key={d} aria-pressed={difficulty === d} onClick={() => setDifficulty(d)} className="nb-tab">
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              {shown.length === 0 && <div className="nb-card p-8 text-center text-sm font-medium nb-muted">No problems match your search.</div>}
              {shown.map(({ pattern, problems }) => {
                const isOpen = filtering || open.includes(pattern.id);
                return (
                  <section key={pattern.id} id={`dsa-${pattern.id}`} className="nb-card overflow-hidden" style={{ scrollMarginTop: 'var(--nav-space)' }}>
                    <button className="nb-head w-full text-left" aria-expanded={isOpen} disabled={filtering} onClick={() => toggleOpen(pattern.id)}>
                      <span>{pattern.name}</span>
                      <span className="flex items-center gap-3 shrink-0 text-xs nb-muted">
                        {doneIn(pattern)} / {pattern.problems.length}
                        {!filtering && <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />}
                      </span>
                    </button>
                    {isOpen && (
                      <>
                        {!filtering && (
                          <dl className="grid sm:grid-cols-2 gap-x-8 gap-y-4 p-5" style={{ borderBottom: '1px solid var(--color-stroke-light)' }}>
                            <Hint label="When to use it">{pattern.spot}</Hint>
                            <Hint label="Approach">{pattern.approach}</Hint>
                            <Hint label="Interview tip">{pattern.watch}</Hint>
                            <Hint label="Typical cost">{pattern.cost}</Hint>
                          </dl>
                        )}
                        {problems.map((x) => {
                          const done = isDone(x.slug);
                          return (
                            <div key={x.slug} className="nb-row !cursor-default">
                              <button
                                role="checkbox"
                                aria-checked={done}
                                aria-label={`${x.title} solved`}
                                onClick={() => onToggle(keyOf(x.slug))}
                                className={`nb-check ${done ? 'nb-check-on' : ''}`}
                              >
                                {done && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                              </button>
                              <button onClick={() => openProblem(x.slug)} className="flex-1 min-w-0 text-left text-sm font-medium truncate hover:underline underline-offset-4">
                                {x.title}
                              </button>
                              <a
                                href={`https://leetcode.com/problems/${x.slug}/`}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`${x.title} on LeetCode`}
                                className="flex items-center gap-1.5 shrink-0 text-xs font-medium nb-muted hover:underline underline-offset-4"
                              >
                                <span className="hidden sm:inline">LeetCode</span>
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                              <span className={`nb-diff nb-diff-${x.difficulty.toLowerCase()} min-w-[64px] justify-center shrink-0`}>{x.difficulty}</span>
                            </div>
                          );
                        })}
                      </>
                    )}
                  </section>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
