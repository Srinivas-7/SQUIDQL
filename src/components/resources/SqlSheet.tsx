import React, { useState } from 'react';
import { BarChart3, Check, ExternalLink, FileText, ListOrdered } from 'lucide-react';
import { ALL_CHALLENGES, CHALLENGES } from '../../data/challenges';
import { SQL_RESOURCES } from '../../data/resources';
import type { Challenge, UserProgress } from '../../types';
import { CourseNav, ProblemFilter, type DifficultyFilter } from '../common/CourseNav';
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

/** The track open last, so coming back from the editor returns to it. */
let last = SQL_50;

interface SqlSheetProps {
  initialTrackId?: string | null;
  progress: UserProgress;
  onOpen: (problem: Challenge) => void;
}

/** SQL Practice: every track, and the problems of one track by section. */
export const SqlSheet: React.FC<SqlSheetProps> = ({ initialTrackId, progress, onOpen }) => {
  const solved = (p: Challenge) => !!progress.completedChallenges[p.id];
  const count = (problems: Challenge[]) => problems.filter(solved).length;

  const [trackId, setTrackId] = useState(() => (TRACKS.find((t) => t.id === (initialTrackId || last)) ?? TRACKS[0]).id);
  const [query, setQuery] = useState('');
  const [difficulty, setDifficulty] = useState<DifficultyFilter>('All');
  const [solution, setSolution] = useState<Challenge | null>(null);

  const at = TRACKS.findIndex((t) => t.id === trackId);
  const track = TRACKS[at];

  const openTrack = (id: string) => {
    last = id;
    setTrackId(id);
    setQuery('');
    setDifficulty('All');
  };
  const open = (p: Challenge) => {
    last = track.id;
    onOpen(p);
  };

  const q = query.trim().toLowerCase();
  const shown = track.sections
    .map((s) => ({ s, problems: s.problems.filter((p) => (difficulty === 'All' || p.difficulty === difficulty) && `${p.title} ${p.description} ${s.key}`.toLowerCase().includes(q)) }))
    .filter((x) => x.problems.length > 0);

  const everything = TRACKS.flatMap((t) => t.problems);

  return (
    <div className="cs">
      <CourseNav
        title="SQL Practice"
        count={`${everything.length} problems`}
        groups={TRACKS.map((t) => ({ id: t.id, name: t.name, hint: t.about, done: count(t.problems), total: t.problems.length }))}
        group={track.id}
        done={count(everything)}
        total={everything.length}
        onGroup={openTrack}
      />

      <div className="cs-main">
        <select className="nb-input cs-select" aria-label="Track" value={track.id} onChange={(e) => openTrack(e.target.value)}>
          {TRACKS.map((t, n) => <option key={t.id} value={t.id}>{n + 1}. {t.name}</option>)}
        </select>

        <header className="cs-head">
          <p className="cs-crumbs">SQL Practice <i>/</i> Track {at + 1} of {TRACKS.length}</p>
          <div className="cs-title">
            <h1>{track.name}</h1>
            <p className="cs-chips">
              <span className="cs-chip vz-green"><BarChart3 size={14} aria-hidden="true" /> {track.level}</span>
              <span className="cs-chip vz-violet"><ListOrdered size={14} aria-hidden="true" /> {track.problems.length} problems</span>
            </p>
          </div>
          <div className="cs-under">
            <p>{track.about}</p>
            {track.site && <a href={track.site} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm underline underline-offset-4 nb-accent">Official site <ExternalLink size={14} aria-hidden="true" /></a>}
          </div>
        </header>

        <section className="cs-list" aria-label="Problems">
          <ProblemFilter query={query} difficulty={difficulty} placeholder={`Search ${track.name}…`} onQuery={setQuery} onDifficulty={setDifficulty} />
          <div className="cs-rows" key={track.id}>
            {shown.length === 0 && <p className="cs-empty">No problems match your search.</p>}
            {shown.map(({ s, problems }) => (
              <React.Fragment key={s.key}>
                {track.sections.length > 1 && <h2><b>{s.name}</b><span>{count(s.problems)}/{s.problems.length}</span>{s.note && <span>{s.note}</span>}</h2>}
                {problems.map((p) => (
                  <div key={p.id} className="nb-row" onClick={() => open(p)}>
                    <span className={`nb-check ${solved(p) ? 'nb-check-on' : ''}`}>{solved(p) && <Check className="w-3.5 h-3.5 stroke-[3]" aria-label="Solved" />}</span>
                    <span className="w-6 shrink-0 text-xs font-medium nb-muted">{String(track.problems.indexOf(p) + 1).padStart(2, '0')}</span>
                    <button className="flex-1 min-w-0 text-left text-sm font-medium hover:underline underline-offset-4">{p.title}</button>
                    {track.id !== SQL_50 && (
                      <button onClick={(e) => { e.stopPropagation(); setSolution(p); }} aria-label={`Solution of ${p.title}`} className="flex items-center gap-1.5 shrink-0 text-xs font-medium nb-muted hover:underline underline-offset-4">
                        <FileText className="w-3.5 h-3.5" /><span className="hidden sm:inline">Solution</span>
                      </button>
                    )}
                    <span className={`nb-diff nb-diff-${p.difficulty.toLowerCase()} min-w-[64px] justify-center shrink-0`}>{p.difficulty}</span>
                  </div>
                ))}
              </React.Fragment>
            ))}
          </div>
        </section>
      </div>

      {solution && <SolutionDialog problem={solution} onClose={() => setSolution(null)} onOpen={() => open(solution)} />}
    </div>
  );
};
