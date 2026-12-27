import React, { lazy, Suspense, useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Clock, ExternalLink, ListOrdered, Sparkles } from 'lucide-react';
import { DSA_PATTERNS, DSA_SLUGS, DSA_WEEKS, type DsaPattern } from '../../data/dsa';
import { isStudied } from '../../services/storage';
import type { UserProgress } from '../../types';
import { Checklist, CourseNav, ProblemFilter, Timeline, type DifficultyFilter } from '../common/CourseNav';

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

export const DsaView: React.FC<DsaViewProps> = ({ progress, onToggle, onMark }) => {
  const isDone = (slug: string) => isStudied(progress, keyOf(slug));
  const doneIn = (p: DsaPattern) => p.problems.filter((x) => isDone(x.slug)).length;
  const complete = (p: DsaPattern) => doneIn(p) === p.problems.length;

  const [active, setActive] = useState(slugFromPath);
  // Start with the pattern of the open problem, or the first unfinished one.
  const [selected, setSelected] = useState(() => (DSA_PATTERNS.find((p) => p.problems.some((x) => x.slug === active)) ?? DSA_PATTERNS.find((p) => !complete(p)) ?? DSA_PATTERNS[0]).id);
  const [query, setQuery] = useState('');
  const [difficulty, setDifficulty] = useState<DifficultyFilter>('All');

  useEffect(() => {
    const onPopState = () => setActive(slugFromPath());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);
  const openProblem = (slug: string | null, patternId?: string) => {
    window.history.pushState({}, '', slug ? `/dsa/${slug}` : '/dsa');
    setActive(slug);
    if (patternId) setSelected(patternId);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };
  const openPattern = (id: string) => {
    setSelected(id);
    setQuery('');
    setDifficulty('All');
  };

  const total = DSA_SLUGS.length;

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
          onBack={() => openProblem(null, pattern.id)}
          onPrev={step(at - 1)}
          onNext={step(at + 1)}
        />
      </Suspense>
    );
  }

  const at = DSA_PATTERNS.findIndex((p) => p.id === selected);
  const pattern = DSA_PATTERNS[at];
  const next = DSA_PATTERNS[at + 1];
  const week = DSA_WEEKS.findIndex((w) => w.week === pattern.week);
  const ofWeek = (w: number) => DSA_PATTERNS.filter((p) => p.week === w);

  const q = query.trim().toLowerCase();
  const filtering = q !== '' || difficulty !== 'All';
  const shown = (filtering ? DSA_PATTERNS : [pattern])
    .map((p) => ({
      p,
      problems: p.problems.filter((x) => (difficulty === 'All' || x.difficulty === difficulty) && (x.title.toLowerCase().includes(q) || p.name.toLowerCase().includes(q))),
    }))
    .filter((x) => x.problems.length > 0);

  return (
    <div className="cs">
      <CourseNav
        title="DSA sheet"
        count={`${total} problems`}
        groups={DSA_PATTERNS.map((p) => ({ id: p.id, name: p.name, hint: p.spot, done: doneIn(p), total: p.problems.length, items: p.problems.map((x) => ({ key: x.slug, title: x.title, done: isDone(x.slug) })) }))}
        group={selected}
        done={DSA_SLUGS.filter(isDone).length}
        total={total}
        onGroup={openPattern}
        onItem={openProblem}
      />

      <div className="cs-main">
        <select className="nb-input cs-select" aria-label="Pattern" value={selected} onChange={(e) => openPattern(e.target.value)}>
          {DSA_PATTERNS.map((p, n) => <option key={p.id} value={p.id}>{n + 1}. {p.name}</option>)}
        </select>

        <header className="cs-head">
          <p className="cs-crumbs">DSA sheet <i>/</i> Pattern {at + 1} of {DSA_PATTERNS.length}</p>
          <div className="cs-title">
            <h1>{pattern.name}</h1>
            <p className="cs-chips">
              <span className="cs-chip vz-yellow"><Clock size={14} aria-hidden="true" /> {pattern.cost}</span>
              <span className="cs-chip vz-violet"><ListOrdered size={14} aria-hidden="true" /> {pattern.problems.length} problems</span>
            </p>
          </div>
          <div className="cs-under"><p>Learn to spot the pattern, then solve its problems here or on LeetCode.</p></div>
        </header>

        <div className="cs-lesson">
          <div className="cs-visual">
            <section className="cs-list" aria-label="Problems">
              <ProblemFilter query={query} difficulty={difficulty} placeholder="Search all problems or patterns…" onQuery={setQuery} onDifficulty={setDifficulty} />
              <div className="cs-rows">
                {shown.length === 0 && <p className="cs-empty">No problems match your search.</p>}
                {shown.map(({ p, problems }) => (
                  <React.Fragment key={p.id}>
                    {filtering && <h2>{p.name}</h2>}
                    {problems.map((x) => {
                      const done = isDone(x.slug);
                      return (
                        <div key={x.slug} className="nb-row !cursor-default">
                          <button role="checkbox" aria-checked={done} aria-label={`${x.title} solved`} onClick={() => onToggle(keyOf(x.slug))} className={`nb-check ${done ? 'nb-check-on' : ''}`}>
                            {done && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          </button>
                          <button onClick={() => openProblem(x.slug, p.id)} className="flex-1 min-w-0 text-left text-sm font-medium hover:underline underline-offset-4">{x.title}</button>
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
            </section>
            <Timeline
              title="Ten-week study plan"
              note={`Week ${pattern.week} of ${DSA_WEEKS.length}`}
              steps={DSA_WEEKS.map((w) => ({ label: ofWeek(w.week).map((p) => p.name.split(/[,:&(]/)[0].trim()).join(', '), past: ofWeek(w.week).every(complete) }))}
              current={week}
              onPick={(n) => openPattern(ofWeek(DSA_WEEKS[n].week)[0].id)}
            />
          </div>

          <aside className="cs-side">
            <section className="cs-panel cs-explain">
              <header><span>Pattern {at + 1} / {DSA_PATTERNS.length}</span><b className="cs-chip vz-blue">Week {pattern.week}</b></header>
              <div className="cs-explain-text" key={pattern.id}>
                <h2>When to use it</h2>
                <p>{pattern.spot}</p>
                <h2>Approach</h2>
                <p>{pattern.approach}</p>
                <div className="cs-key"><Sparkles size={18} aria-hidden="true" /><p><b>Interview tip</b>{pattern.watch}</p></div>
                <h2>This week</h2>
                <p>Solve three to four problems a day. Try each one for 30 minutes before you look for help, and repeat the ones you missed at the weekend.</p>
                <p>Core subjects this week: {DSA_WEEKS[week].core}</p>
              </div>
              <div className="cs-move">
                <button className="cs-raised" disabled={at === 0} onClick={() => openPattern(DSA_PATTERNS[at - 1].id)}><ArrowLeft size={16} /> Back</button>
                {next && <button className="cs-raised cs-go" onClick={() => openPattern(next.id)}><span>Next: {next.name}</span><ArrowRight size={16} /></button>}
              </div>
            </section>
            <Checklist
              title="Your progress"
              items={(['Easy', 'Medium', 'Hard'] as const).flatMap((d) => {
                const all = pattern.problems.filter((x) => x.difficulty === d);
                const solved = all.filter((x) => isDone(x.slug)).length;
                return all.length ? [{ text: `${d}: ${solved} of ${all.length} solved`, done: solved === all.length }] : [];
              })}
            />
          </aside>
        </div>
      </div>
    </div>
  );
};
