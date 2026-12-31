import React, { useReducer, useState } from 'react';
import { ArrowRight, Check, Lock } from 'lucide-react';
import { CHALLENGE_DAYS, PER_DAY, challengeDay, isSolved, problemsOf, solvedOn, totalSolved, type ChallengeProblem } from '../../services/challenge';
import type { UserProgress } from '../../types';
import type { NavPage } from '../layout/Navbar';
import { Countdown } from './Countdown';
import { Ticket } from './Ticket';

interface ChallengeViewProps {
  progress: UserProgress;
  onNavigate: (page: NavPage, questionId?: number, trackId?: string) => void;
  onAccept: () => void;
}

const DAYS = Array.from({ length: CHALLENGE_DAYS }, (_, i) => i + 1);
const TOTAL = CHALLENGE_DAYS * PER_DAY;

/** The earlier day a problem was opened from, so coming back from the editor shows it again. */
let lastDay: number | null = null;

/** /challenge: asks to accept the challenge, then shows the five problems of each day. */
export const ChallengeView: React.FC<ChallengeViewProps> = ({ progress, onNavigate, onAccept }) => {
  const today = challengeDay(progress);
  const [picked, setPicked] = useState(lastDay);
  // The day comes from the clock, so the page must render again when a new day starts.
  const [, refresh] = useReducer((n: number) => n + 1, 0);

  const open = (p: ChallengeProblem, from: number) => {
    lastDay = from === today ? null : from;
    if (p.slug) onNavigate('dsa', undefined, p.slug);
    else onNavigate('questions', p.sqlId);
  };
  const showToday = () => {
    lastDay = null;
    setPicked(null);
  };

  if (today === null) {
    return (
      <div className="ch">
        <Ticket as="h1" stub={[CHALLENGE_DAYS, 'days']} title="Do you accept the challenge?" text={`${PER_DAY} problems a day for ${CHALLENGE_DAYS} days, one after another. ${TOTAL} problems in all.`}>
          <div className="ch-acts">
            <button className="nb-btn nb-btn-ink nb-btn-lg" onClick={onAccept}>Accept the challenge</button>
            <button className="nb-btn nb-btn-ghost nb-btn-lg" onClick={() => onNavigate('home')}>Not now</button>
          </div>
        </Ticket>
        <ol className="ch-rules">
          <li><b>Day 1 starts when you accept.</b> The next five problems open every day at 5 AM.</li>
          <li><b>A problem counts when you submit it</b> and all its tests pass. Ones you solved before count too.</li>
          <li><b>Missed a day?</b> Its problems stay open, so you can catch up.</li>
        </ol>
      </div>
    );
  }

  const day = Math.min(picked ?? today, today);
  const problems = problemsOf(day);
  const solvedToday = solvedOn(progress, today);
  const next = problemsOf(today).find((p) => !isSolved(progress, p));
  const total = totalSolved(progress);
  const status = total === TOTAL
    ? `You finished all ${TOTAL} problems.`
    : solvedToday === PER_DAY
      ? today === CHALLENGE_DAYS ? 'Today is done. Finish the days you missed.' : 'All five done. The next five open at 5 AM.'
      : `${solvedToday} of ${PER_DAY} done today.`;

  return (
    <div className="ch">
      <Ticket as="h1" stub={[today, `of ${CHALLENGE_DAYS}`]} title={`Day ${today}`} text={status}
        aside={today < CHALLENGE_DAYS && <Countdown label="Next five open in" onEnd={() => { showToday(); refresh(); }} />}
      >
        {next && (
          <div className="ch-acts">
            <button className="nb-btn nb-btn-ink nb-btn-lg" onClick={() => open(next, today)}>{solvedToday ? 'Continue' : 'Start'}: {next.title}</button>
          </div>
        )}
      </Ticket>

      <section className="ch-panel" aria-label={`Problems of day ${day}`}>
        <header>
          <h2>{day === today ? "Today's five" : `Day ${day}`}</h2>
          <span>{solvedOn(progress, day)} of {PER_DAY} solved</span>
        </header>
        {problems.map((p, i) => {
          const done = isSolved(progress, p);
          return (
            <button key={p.title} className={`nb-row w-full text-left ${done ? 'nb-row-done' : ''}`} onClick={() => open(p, day)}>
              <span className="w-8 shrink-0 text-xs font-medium nb-muted">{(day - 1) * PER_DAY + i + 1}</span>
              <span className="flex-1 min-w-0 text-sm font-medium">{p.title}{done && <span className="sr-only"> (solved)</span>}</span>
              <span className="hidden sm:inline text-xs nb-muted">{p.note}</span>
              <span className={`nb-diff nb-diff-${p.difficulty.toLowerCase()} min-w-[64px] justify-center shrink-0`}>{p.difficulty}</span>
              <ArrowRight size={14} className="shrink-0 nb-muted" aria-hidden="true" />
            </button>
          );
        })}
      </section>

      <section className="ch-panel" aria-label="All days">
        <header>
          <h2>All {CHALLENGE_DAYS} days</h2>
          <span>{total} of {TOTAL} solved</span>
        </header>
        <div className="ch-days">
          {DAYS.map((d) => {
            const locked = d > today;
            const count = solvedOn(progress, d);
            const full = count === PER_DAY;
            return (
              <button
                key={d}
                className={`ch-day ${full ? 'is-done' : d === today ? 'is-today' : ''}`}
                disabled={locked}
                aria-pressed={d === day}
                aria-label={`Day ${d}: ${locked ? 'locked' : `${count} of ${PER_DAY} solved`}`}
                onClick={() => (d === today ? showToday() : setPicked(d))}
              >
                <b>{d}</b>
                {full ? <Check size={14} aria-hidden="true" /> : locked ? <Lock size={12} aria-hidden="true" /> : <small>{count}/{PER_DAY}</small>}
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
