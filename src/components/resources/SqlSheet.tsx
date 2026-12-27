import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, BarChart3, Check, ExternalLink, FileText, ListOrdered, Sparkles } from 'lucide-react';
import { ALL_CHALLENGES, CHALLENGES } from '../../data/challenges';
import { SQL_RESOURCES } from '../../data/resources';
import type { Challenge, UserProgress } from '../../types';
import { Checklist, CourseNav, ProblemFilter, Timeline, type DifficultyFilter } from '../common/CourseNav';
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

/** The section open last, so coming back from the editor returns to it. */
let last = { track: SQL_50, section: '' };

interface SqlSheetProps {
  initialTrackId?: string | null;
  progress: UserProgress;
  onOpen: (problem: Challenge) => void;
}

/** SQL Practice: every track with its sections, and the problems of one section. */
export const SqlSheet: React.FC<SqlSheetProps> = ({ initialTrackId, progress, onOpen }) => {
  const solved = (p: Challenge) => !!progress.completedChallenges[p.id];
  const count = (problems: Challenge[]) => problems.filter(solved).length;
  const complete = (s: Section) => s.problems.every(solved);
  const spotIn = (trackId: string) => {
    const track = TRACKS.find((t) => t.id === trackId) ?? TRACKS[0];
    const remembered = last.track === track.id && track.sections.find((s) => s.key === last.section);
    return { track: track.id, section: (remembered || track.sections.find((s) => !complete(s)) || track.sections[0]).key };
  };

  const [spot, setSpot] = useState(() => spotIn(initialTrackId || last.track));
  const [query, setQuery] = useState('');
  const [difficulty, setDifficulty] = useState<DifficultyFilter>('All');
  const [solution, setSolution] = useState<Challenge | null>(null);

  const track = TRACKS.find((t) => t.id === spot.track)!;
  const at = track.sections.findIndex((s) => s.key === spot.section);
  const section = track.sections[at];
  const next = track.sections[at + 1];

  const openSection = (key: string, trackId = track.id) => {
    last = { track: trackId, section: key };
    setSpot(last);
    setQuery('');
    setDifficulty('All');
  };
  const open = (p: Challenge, key: string) => {
    last = { track: track.id, section: key };
    onOpen(p);
  };

  const q = query.trim().toLowerCase();
  const filtering = q !== '' || difficulty !== 'All';
  const shown = (filtering ? track.sections : [section])
    .map((s) => ({ s, problems: s.problems.filter((p) => (difficulty === 'All' || p.difficulty === difficulty) && `${p.title} ${p.description} ${s.key}`.toLowerCase().includes(q)) }))
    .filter((x) => x.problems.length > 0);

  const everything = TRACKS.flatMap((t) => t.problems);
  const concepts = [...new Set(section.problems.flatMap((p) => p.concepts ?? []))];

  return (
    <div className="cs">
      <CourseNav
        title="SQL Practice"
        count={`${everything.length} problems`}
        groups={TRACKS.map((t) => ({ id: t.id, name: t.name, hint: t.about, done: count(t.problems), total: t.problems.length, items: t.sections.map((s) => ({ key: s.key, title: s.name, done: complete(s) })) }))}
        group={track.id}
        current={section.key}
        done={count(everything)}
        total={everything.length}
        onItem={openSection}
      />

      <div className="cs-main">
        <select className="nb-input cs-select" aria-label="Track and section" value={`${track.id}|${section.key}`} onChange={(e) => { const [t, ...s] = e.target.value.split('|'); openSection(s.join('|'), t); }}>
          {TRACKS.map((t) => (
            <optgroup key={t.id} label={t.name}>
              {t.sections.map((s, n) => <option key={s.key} value={`${t.id}|${s.key}`}>{n + 1}. {s.name}</option>)}
            </optgroup>
          ))}
        </select>

        <header className="cs-head">
          <p className="cs-crumbs">{track.name} <i>/</i> Section {at + 1} of {track.sections.length}</p>
          <div className="cs-title">
            <h1>{section.name}</h1>
            <p className="cs-chips">
              <span className="cs-chip vz-green"><BarChart3 size={14} aria-hidden="true" /> {track.level}</span>
              <span className="cs-chip vz-violet"><ListOrdered size={14} aria-hidden="true" /> {section.problems.length} {section.problems.length === 1 ? 'problem' : 'problems'}</span>
            </p>
          </div>
          <div className="cs-under"><p>{section.note ?? track.about}</p></div>
        </header>

        <div className="cs-lesson">
          <div className="cs-visual">
            <section className="cs-list" aria-label="Problems">
              <ProblemFilter query={query} difficulty={difficulty} placeholder={`Search ${track.name}…`} onQuery={setQuery} onDifficulty={setDifficulty} />
              <div className="cs-rows">
                {shown.length === 0 && <p className="cs-empty">No problems match your search.</p>}
                {shown.map(({ s, problems }) => (
                  <React.Fragment key={s.key}>
                    {filtering && <h2>{s.name}</h2>}
                    {problems.map((p) => (
                      <div key={p.id} className="nb-row" onClick={() => open(p, s.key)}>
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
            <Timeline title="In this track" note={`Section ${at + 1} of ${track.sections.length}`} steps={track.sections.map((s) => ({ label: s.name, past: complete(s) }))} current={at} onPick={(n) => openSection(track.sections[n].key)} />
          </div>

          <aside className="cs-side">
            <section className="cs-panel cs-explain">
              <header><span>Section {at + 1} / {track.sections.length}</span><b className="cs-chip vz-blue">{count(section.problems)} of {section.problems.length} solved</b></header>
              <div className="cs-explain-text" key={`${track.id}-${section.key}`}>
                <h2>{track.name}</h2>
                <p>{track.about}</p>
                {section.note && <><h2>{section.name}</h2><p>{section.note}</p></>}
                <h2>How it works</h2>
                <p>Open a problem to see its tables and the expected output. <strong>Run</strong> tries your query on the sample data. <strong>Submit</strong> checks it with up to 10 test cases.</p>
                <div className="cs-key"><Sparkles size={18} aria-hidden="true" /><p><b>Tip</b>Before you write, say which tables you need, how they join and what one result row stands for.</p></div>
                {track.site && <p><a href={track.site} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 underline underline-offset-4 nb-accent">Official site <ExternalLink size={14} /></a></p>}
              </div>
              <div className="cs-move">
                <button className="cs-raised" disabled={at === 0} onClick={() => openSection(track.sections[at - 1].key)}><ArrowLeft size={16} /> Back</button>
                {next && <button className="cs-raised cs-go" onClick={() => openSection(next.key)}><span>Next: {next.name}</span><ArrowRight size={16} /></button>}
              </div>
            </section>
            {concepts.length > 0 && (
              <Checklist title="You’ll practise" items={concepts.map((c) => ({ text: c, done: section.problems.filter((p) => p.concepts?.includes(c)).every(solved) }))} />
            )}
          </aside>
        </div>
      </div>

      {solution && <SolutionDialog problem={solution} onClose={() => setSolution(null)} onOpen={() => open(solution, solution.section || 'Practice')} />}
    </div>
  );
};
