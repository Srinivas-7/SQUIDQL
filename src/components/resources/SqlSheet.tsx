import React, { useEffect, useState } from 'react';
import { ExternalLink, FileText } from 'lucide-react';
import { ALL_CHALLENGES, CHALLENGES } from '../../data/challenges';
import { SQL_RESOURCES } from '../../data/resources';
import type { Challenge, UserProgress } from '../../types';
import { ProblemFilter, ProblemTable, SheetHead, SheetPage, TopicRow, type DifficultyFilter } from '../common/Sheet';
import { SolutionDialog } from './SolutionDialog';

/** What each SQL 50 level practises, by its name in the problem data. */
const LEVEL_NOTES: Record<string, string> = {
  'LEVEL 1: Foundation Mode': 'Filter rows, group them and find totals, averages and the highest salary.',
  'LEVEL 2: JOIN Detective': 'Combine tables with inner, left and self joins, and find the rows that have no match.',
  'LEVEL 3: Subquery Sense': 'Put one query inside another to compare rows with averages and check what exists.',
  'LEVEL 4: Query Builder': 'Mix joins, groups and subqueries to answer real sales and staff questions.',
  'LEVEL 5: Interview Arena': 'Harder questions in interview style: ranking, first and latest rows, and login streaks.',
};

interface Section { key: string; name: string; note?: string; problems: Challenge[] }
interface Track { id: string; name: string; about: string; level: string; site?: string; problems: Challenge[]; sections: Section[] }

function makeTrack(track: Omit<Track, 'sections'>): Track {
  const sections: Section[] = [];
  for (const p of track.problems) {
    const key = p.section || 'Practice';
    const found = sections.find((s) => s.key === key);
    if (found) found.problems.push(p);
    else sections.push({ key, name: key.replace(/^LEVEL \d+: /, ''), note: LEVEL_NOTES[key], problems: [p] });
  }
  return { ...track, sections };
}

const SQL_50 = 'workout-50';
const TRACKS: Track[] = [
  makeTrack({ id: SQL_50, name: 'SQL 50', about: 'Stop knowing SQL only in theory. Start recognizing the right approach and writing it.', level: 'Beginner to Advanced', problems: CHALLENGES }),
  ...SQL_RESOURCES.map((r) => makeTrack({ id: r.id, name: r.title, about: r.description, level: r.level, site: r.destination, problems: ALL_CHALLENGES.filter((c) => c.track === r.id) })),
].filter((t) => t.problems.length > 0);

const everything = TRACKS.flatMap((t) => t.problems);

/** /resources shows all tracks and /resources/sqlzoo one track. /questions is the SQL 50 list. */
const readTrack = () => {
  const [, page, id] = window.location.pathname.toLowerCase().split('/');
  return TRACKS.find((t) => t.id === (page === 'questions' ? SQL_50 : id));
};

interface SqlSheetProps {
  progress: UserProgress;
  onOpen: (problem: Challenge) => void;
  /** Opens a track, or all tracks when there is no id. */
  onTrack: (id?: string) => void;
  onChallenge: () => void;
}

/** SQL practice: a row for every track, and the problems of one track by section. */
export const SqlSheet: React.FC<SqlSheetProps> = ({ progress, onOpen, onTrack, onChallenge }) => {
  const solved = (p: Challenge) => !!progress.completedChallenges[p.id];
  const count = (problems: Challenge[]) => problems.filter(solved).length;

  const [track, setTrack] = useState(readTrack);
  const [query, setQuery] = useState('');
  const [difficulty, setDifficulty] = useState<DifficultyFilter>('All');
  const [solution, setSolution] = useState<Challenge | null>(null);

  useEffect(() => {
    const onPopState = () => {
      setTrack(readTrack());
      setQuery('');
      setDifficulty('All');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const q = query.trim().toLowerCase();
  const filtering = q !== '' || difficulty !== 'All';
  const groups = (track ? track.sections : TRACKS)
    .map((s) => ({
      name: track?.sections.length === 1 ? undefined : s.name,
      note: track ? `${count(s.problems)} / ${s.problems.length}${'note' in s && s.note ? ` · ${s.note}` : ''}` : undefined,
      rows: s.problems
        // The number is the place in the track, so it stays the same in a search.
        .map((p) => ({ p, number: (track ?? (s as Track)).problems.indexOf(p) + 1 }))
        .filter(({ p }) => (difficulty === 'All' || p.difficulty === difficulty) && `${p.title} ${p.description} ${p.section ?? ''} ${track ? '' : s.name}`.toLowerCase().includes(q))
        .map(({ p, number }) => ({
          key: p.id,
          number,
          title: p.title,
          difficulty: p.difficulty,
          done: solved(p),
          topics: p.concepts,
          open: () => onOpen(p),
          // SQL 50 is a workout, so its solutions stay hidden.
          action: !CHALLENGES.includes(p) && <button className="sh-link" onClick={() => setSolution(p)} aria-label={`Solution of ${p.title}`}><FileText size={14} aria-hidden="true" /></button>,
        })),
    }))
    .filter((g) => g.rows.length > 0);

  const problems = track?.problems ?? everything;
  const next = problems.find((p) => !solved(p));
  const hasSolutions = groups.some((g) => g.rows.some((r) => r.action));

  return (
    <SheetPage progress={progress} onChallenge={onChallenge} next={next && { title: next.title, note: `${TRACKS.find((t) => t.problems.includes(next))!.name} · ${next.difficulty}`, open: () => onOpen(next) }}>
      <SheetHead
        crumbs={track ? [{ label: 'Practice' }, { label: 'SQL practice', open: () => onTrack() }] : [{ label: 'Practice' }]}
        title={track ? track.name : 'SQL practice'}
        about={track ? track.about : `${TRACKS.length} tracks. Write real queries against sample tables and check them with test cases.`}
        problems={problems.map((p) => ({ difficulty: p.difficulty, done: solved(p) }))}
      >
        {track && <span className="nb-tag">{track.level}</span>}
        {track?.site && <a href={track.site} target="_blank" rel="noopener noreferrer" className="sh-link">Official site <ExternalLink size={14} aria-hidden="true" /></a>}
      </SheetHead>
      <ProblemFilter query={query} difficulty={difficulty} placeholder={track ? 'Search this track' : 'Search problems or tracks'} count={groups.reduce((n, g) => n + g.rows.length, 0)} onQuery={setQuery} onDifficulty={setDifficulty} />
      {track || filtering ? <ProblemTable groups={groups} action={hasSolutions ? 'Solution' : undefined} /> : (
        <ul className="sh-topics">
          {TRACKS.map((t) => <TopicRow key={t.id} name={t.name} total={t.problems.length} done={count(t.problems)} onOpen={() => onTrack(t.id)} />)}
        </ul>
      )}
      {solution && <SolutionDialog problem={solution} onClose={() => setSolution(null)} onOpen={() => onOpen(solution)} />}
    </SheetPage>
  );
};
