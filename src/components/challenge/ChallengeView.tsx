import React, { useReducer, useState } from 'react';
import { ArrowRight, CircleCheck } from 'lucide-react';
import { CHALLENGE_DAYS, PER_DAY, challengeDay, isSolved, problemsOf, solvedOn, totalSolved, type ChallengeProblem } from '../../services/challenge';
import type { UserProgress } from '../../types';
import type { NavPage } from '../layout/Navbar';
import { Countdown } from './Countdown';
import './challenge.css';

interface ChallengeViewProps {
  progress: UserProgress;
  onNavigate: (page: NavPage, questionId?: number, trackId?: string) => void;
  onAccept: () => void;
}

const DAYS = Array.from({ length: CHALLENGE_DAYS }, (_, i) => i + 1);
const TOTAL = CHALLENGE_DAYS * PER_DAY;

/** The paper ticket in the corner of the hero card. */
const Stub: React.FC<{ value: number; label: string }> = ({ value, label }) => <p className="ch-paper" aria-hidden="true"><b>{value}</b> {label}</p>;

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
        <div className="ch-col">
          <section className="ch-hero">
            <span className="ch-live">Starts when you do</span>
            <h1>{CHALLENGE_DAYS} days. {TOTAL} problems.<br />Do you accept the challenge?</h1>
            <p>{PER_DAY} problems a day, one after another, until the whole DSA sheet is done.</p>
            <div className="ch-acts">
              <button className="nb-btn nb-btn-primary nb-btn-lg" onClick={onAccept}>Accept the challenge <ArrowRight className="go" size={16} aria-hidden="true" /></button>
              <button className="nb-btn nb-btn-ghost nb-btn-lg" onClick={() => onNavigate('home')}>Not now</button>
            </div>
            <Stub value={CHALLENGE_DAYS} label="days" />
          </section>
          <section className="ch-panel" aria-label="Problems of day 1">
            <header><h2>Day 1 problems</h2><span>{PER_DAY} problems</span></header>
            <ul>
              {problemsOf(1).map((p, i) => (
                <li key={p.title} className="nb-row !cursor-default hover:!bg-transparent">
                  <span className="flex-1 min-w-0 text-xs font-semibold">{i + 1}. {p.title}</span>
                  <span className={`nb-diff nb-diff-${p.difficulty.toLowerCase()}`}>{p.difficulty}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
        <ol className="ch-col ch-rules">
          <li><b>Day 1 starts when you accept</b>The next five problems open every day at 5 AM.</li>
          <li><b>Solved means submitted</b>A problem counts when all its tests pass. Ones you solved before count too.</li>
          <li><b>Missed a day?</b>Its problems stay open, so you can catch up.</li>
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
      <div className="ch-col">
        <section className="ch-hero">
          <span className="ch-live">{total === TOTAL ? 'Challenge complete' : 'Challenge is live'}</span>
          <h1>Day {today} of {CHALLENGE_DAYS}</h1>
          <p>{status}</p>
          {next && (
            <div className="ch-acts">
              <button className="nb-btn nb-btn-primary nb-btn-lg" onClick={() => open(next, today)}>{solvedToday ? 'Continue' : 'Start'}: {next.title} <ArrowRight className="go" size={16} aria-hidden="true" /></button>
            </div>
          )}
          <Stub value={today} label={`of ${CHALLENGE_DAYS}`} />
        </section>

        <section className="ch-panel" aria-label={`Problems of day ${day}`}>
          <header>
            <h2>{day === today ? "Today's problems" : `Day ${day} problems`}</h2>
            <span>{solvedOn(progress, day)} of {PER_DAY} solved</span>
          </header>
          {problems.map((p, i) => {
            const done = isSolved(progress, p);
            return (
              <button key={p.title} className={`nb-row w-full text-left ${done ? 'nb-row-done' : ''}`} onClick={() => open(p, day)}>
                <CircleCheck size={14} className={`shrink-0 ${done ? 'text-[var(--color-green)]' : 'text-[#5a5a5a]'}`} aria-hidden="true" />
                <span className="flex-1 min-w-0 text-xs font-semibold">{(day - 1) * PER_DAY + i + 1}. {p.title}{done && <span className="sr-only"> (solved)</span>}</span>
                <span className="hidden sm:inline-flex nb-tag">{p.note}</span>
                <span className={`nb-diff nb-diff-${p.difficulty.toLowerCase()} min-w-[56px] justify-center shrink-0`}>{p.difficulty}</span>
              </button>
            );
          })}
        </section>
      </div>

      <div className="ch-col">
        {today < CHALLENGE_DAYS && <Countdown label="Next five open in" onEnd={() => { showToday(); refresh(); }} />}
        <section className="ch-panel" aria-label="All days">
          <header>
            <h2>All {CHALLENGE_DAYS} days</h2>
            <span>{total} of {TOTAL} solved</span>
          </header>
          <div className="ch-days">
            {DAYS.map((d) => {
              const locked = d > today;
              const count = solvedOn(progress, d);
              return (
                <button
                  key={d}
                  className={`ch-day ${count === PER_DAY ? 'is-done' : d === today ? 'is-today' : ''}`}
                  disabled={locked}
                  aria-pressed={d === day}
                  aria-label={`Day ${d}: ${locked ? 'locked' : `${count} of ${PER_DAY} solved`}`}
                  onClick={() => (d === today ? showToday() : setPicked(d))}
                >
                  {d}
                  <i aria-hidden="true"><i style={{ width: `${(count / PER_DAY) * 100}%` }} /></i>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
