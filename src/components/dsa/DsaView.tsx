import React, { lazy, Suspense, useEffect, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { DSA_PATTERNS, DSA_SLUGS, type DsaPattern } from '../../data/dsa';
import { cameFromChallenge } from '../../services/challenge';
import { isStudied } from '../../services/storage';
import type { UserProgress } from '../../types';
import { ProblemFilter, ProblemTable, SheetHead, SheetPage, TopicRow, type DifficultyFilter } from '../common/Sheet';
import { scrollTop } from '../layout/scrollTop';

// Loaded when a problem is opened: it brings the code editor and all test cases.
const DsaWorkspace = lazy(() => import('./DsaWorkspace').then((m) => ({ default: m.DsaWorkspace })));

interface DsaViewProps {
  progress: UserProgress;
  onMark: (key: string, done: boolean) => void;
  /** Opens the 40-day challenge. */
  onChallenge: () => void;
}

const keyOf = (slug: string) => `dsa:${slug}`;
const PROBLEMS = new Map(DSA_PATTERNS.flatMap((p) => p.problems.map((x) => [x.slug, { title: x.title, difficulty: x.difficulty, topic: p.name }] as const)).reverse());

/** /dsa shows all topics, /dsa/topic/arrays opens one of them and /dsa/two-sum is one problem. */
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
    scrollTop();
  };
  const openProblem = (slug: string) => go(`/dsa/${slug}`);
  const openTopic = (id: string) => {
    setQuery('');
    setDifficulty('All');
    go(`/dsa/topic/${id}`);
  };
  const toggleTopic = (id: string) => {
    window.history.replaceState({}, '', id === topic ? '/dsa' : `/dsa/topic/${id}`);
    setPlace(readPath());
  };

  if (active) {
    const pattern = DSA_PATTERNS.find((p) => p.problems.some((x) => x.slug === active))!;
    const at = DSA_SLUGS.indexOf(active);
    // The next problem keeps the way back to the challenge.
    const step = (to: number) => (DSA_SLUGS[to] ? () => go(`/dsa/${DSA_SLUGS[to]}`, window.history.state) : undefined);
    const fromChallenge = cameFromChallenge();
    return (
      <Suspense fallback={<p className="ap-full p-10 text-center nb-muted">Loading…</p>}>
        <DsaWorkspace
          key={active}
          problem={pattern.problems.find((x) => x.slug === active)!}
          pattern={pattern}
          position={at + 1}
          total={DSA_SLUGS.length}
          isSolved={isDone}
          onSolved={() => onMark(keyOf(active), true)}
          backLabel={fromChallenge ? 'Challenge' : 'Problems'}
          onBack={fromChallenge ? onChallenge : () => openTopic(pattern.id)}
          onOpen={(slug) => go(`/dsa/${slug}`, window.history.state)}
          onPrev={step(at - 1)}
          onNext={step(at + 1)}
        />
      </Suspense>
    );
  }

  const q = query.trim().toLowerCase();
  const filtering = q !== '' || difficulty !== 'All';
  const rowsOf = (p: DsaPattern) =>
    p.problems.map((x, i) => ({
      key: x.slug,
      // The number is the place in the topic, so it stays the same in a search.
      number: i + 1,
      title: x.title,
      difficulty: x.difficulty,
      done: isDone(x.slug),
      open: () => openProblem(x.slug),
      action: <a className="sh-link" href={`https://leetcode.com/problems/${x.slug}/`} target="_blank" rel="noopener noreferrer" aria-label={`${x.title} on LeetCode`}><ExternalLink size={14} aria-hidden="true" /></a>,
    }));
  const found = DSA_PATTERNS
    .map((p) => ({ name: p.name, rows: rowsOf(p).filter((r) => (difficulty === 'All' || r.difficulty === difficulty) && `${r.title} ${p.name}`.toLowerCase().includes(q)) }))
    .filter((g) => g.rows.length > 0);

  // A problem can be listed under two topics, so each slug counts once.
  const problems = DSA_SLUGS.map((slug) => ({ slug, ...PROBLEMS.get(slug)!, done: isDone(slug) }));
  const next = problems.find((p) => !p.done);

  return (
    <SheetPage progress={progress} onChallenge={onChallenge} next={next && { title: next.title, note: `${next.topic} · ${next.difficulty}`, open: () => openProblem(next.slug) }}>
      <SheetHead crumbs={[{ label: 'Practice' }]} title="DSA sheet" about={`${DSA_PATTERNS.length} topics, each built on one pattern. Solve them in Python, Java or JavaScript, right in the browser.`} problems={problems} />
      <ProblemFilter query={query} difficulty={difficulty} placeholder="Search problems or topics" count={filtering ? found.reduce((n, g) => n + g.rows.length, 0) : problems.length} onQuery={setQuery} onDifficulty={setDifficulty} />
      {filtering ? <ProblemTable groups={found} action="LeetCode" /> : (
        <ul className="sh-topics">
          {DSA_PATTERNS.map((p) => (
            <TopicRow key={p.id} name={p.name} total={p.problems.length} done={doneIn(p)} open={p.id === topic} onOpen={() => toggleTopic(p.id)}>
              <p className="sh-hint">{p.spot} Typical cost: {p.cost}.</p>
              <ProblemTable bare groups={[{ rows: rowsOf(p) }]} action="LeetCode" />
            </TopicRow>
          ))}
        </ul>
      )}
    </SheetPage>
  );
};
