import React, { useEffect, useState } from 'react';
import { ArrowLeft, BarChart3, ExternalLink, FileText, ListOrdered } from 'lucide-react';
import { ALL_CHALLENGES, CHALLENGES } from '../../data/challenges';
import { SQL_RESOURCES } from '../../data/resources';
import type { Challenge, UserProgress } from '../../types';
import { ProblemFilter, type DifficultyFilter } from '../common/CourseNav';
import { TopicCard } from '../common/TopicCard';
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

const TONES = ['blue', 'violet', 'green', 'yellow', 'teal', 'red'];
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
}

/** SQL Practice: a card for every track, and the problems of one track by section. */
export const SqlSheet: React.FC<SqlSheetProps> = ({ progress, onOpen, onTrack }) => {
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
  // The number is the place in the track, so it stays the same in a search.
  const shown = (track ? track.sections : TRACKS)
    .map((s) => ({
      s,
      problems: s.problems
        .map((p) => ({ p, number: (track ?? (s as Track)).problems.indexOf(p) + 1 }))
        .filter(({ p }) => (difficulty === 'All' || p.difficulty === difficulty) && `${p.title} ${p.description} ${p.section ?? ''} ${track ? '' : s.name}`.toLowerCase().includes(q)),
    }))
    .filter((x) => x.problems.length > 0);

  const list = (
    <section className="cs-list" aria-label={track || filtering ? 'Problems' : 'Tracks'}>
      <ProblemFilter query={query} difficulty={difficulty} placeholder={track ? `Search ${track.name}…` : 'Search all problems or tracks…'} onQuery={setQuery} onDifficulty={setDifficulty} />
      {track || filtering ? (
        <div className="cs-rows">
          {shown.length === 0 && <p className="cs-empty">No problems match your search.</p>}
          {shown.map(({ s, problems }) => (
            <React.Fragment key={s.name}>
              {track?.sections.length !== 1 && <h2><b>{s.name}</b><span>{count(s.problems)}/{s.problems.length}</span>{'note' in s && s.note && <span>{s.note}</span>}</h2>}
              {problems.map(({ p, number }) => (
                <div key={p.id} className={`nb-row ${solved(p) ? 'nb-row-done' : ''}`} onClick={() => onOpen(p)}>
                  <span className="w-6 shrink-0 text-xs font-medium nb-muted">{String(number).padStart(2, '0')}</span>
                  <button className="flex-1 min-w-0 text-left text-sm font-medium hover:underline underline-offset-4">{p.title}{solved(p) && <span className="sr-only"> (solved)</span>}</button>
                  {!CHALLENGES.includes(p) && (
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
      ) : (
        <div className="tp-grid">
          {TRACKS.map((t, n) => (
            <TopicCard key={t.id} name={t.name} problems={t.problems} number={n + 1} tone={TONES[n % TONES.length]} done={count(t.problems)} onOpen={() => onTrack(t.id)} />
          ))}
        </div>
      )}
    </section>
  );

  return (
    <div className={`cs ${track ? 'is-single' : 'is-topics'}`}>
      <div className="cs-main">
        {track ? (
          <header className="cs-head">
            <button onClick={() => onTrack()} className="nb-btn nb-btn-sm mb-3"><ArrowLeft className="w-3.5 h-3.5 stroke-[2.5]" /> All tracks</button>
            <div className="cs-title">
              <h1>{TRACKS.indexOf(track) + 1}. {track.name}</h1>
              <p className="cs-chips">
                <span className="cs-chip vz-yellow"><BarChart3 size={14} aria-hidden="true" /> {track.level}</span>
                <span className="cs-chip vz-green"><ListOrdered size={14} aria-hidden="true" /> {count(track.problems)} of {track.problems.length} solved</span>
              </p>
            </div>
            <div className="cs-under">
              <p>{track.about}</p>
              {track.site && <a href={track.site} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm underline underline-offset-4 nb-accent">Official site <ExternalLink size={14} aria-hidden="true" /></a>}
            </div>
          </header>
        ) : (
          <header className="cs-head">
            <div className="cs-title">
              <h1>SQL Practice</h1>
              <div className="tp-total">
                <span>{count(everything)} of {everything.length} solved</span>
                <div className="nb-progress"><span style={{ width: `${(count(everything) / everything.length) * 100}%` }} /></div>
              </div>
            </div>
            <div className="cs-under"><p>{TRACKS.length} tracks. Open one to see its problems.</p></div>
          </header>
        )}
        {list}
      </div>

      {solution && <SolutionDialog problem={solution} onClose={() => setSolution(null)} onOpen={() => onOpen(solution)} />}
    </div>
  );
};
