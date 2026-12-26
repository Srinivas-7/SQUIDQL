import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, Flame } from 'lucide-react';
import type { NavPage } from '../layout/Navbar';
import type { QuizQuestion } from '../../data/core';
import type { UserProgress } from '../../types';
import { ALL_CHALLENGES } from '../../data/challenges';
import { DSA_PATTERNS } from '../../data/dsa';
import oop from '../../data/core/oop.quiz.json';
import dbms from '../../data/core/dbms.quiz.json';
import os from '../../data/core/os.quiz.json';
import cn from '../../data/core/cn.quiz.json';
import { MIX_KINDS, dayKey, getMix, isPickDone, mixStreak, mixWeek } from '../../services/dailyMix';
import { QuizOptions } from '../core/Quiz';
import '../core/core.css';

const QUIZZES: Record<string, { name: string; questions: QuizQuestion[] }> = {
  oop: { name: 'OOP', questions: oop },
  dbms: { name: 'DBMS', questions: dbms },
  os: { name: 'Operating Systems', questions: os },
  cn: { name: 'Networks', questions: cn },
};
const QUIZ_IDS = Object.entries(QUIZZES).flatMap(([subject, { questions }]) => questions.map((_, i) => `${subject}/${i}`));

export interface DailyMixProps {
  progress: UserProgress;
  onNavigate: (page: NavPage, questionId?: number, trackId?: string) => void;
  onMark: (key: string, done: boolean) => void;
}

/** One DSA problem, one SQL problem and one core question for today, with a shared streak. */
export const DailyMix: React.FC<DailyMixProps> = ({ progress, onNavigate, onMark }) => {
  const today = dayKey(new Date());
  // `today` is listed so that a page left open overnight gets a new mix.
  // oxlint-disable-next-line react-hooks/exhaustive-deps
  const picks = useMemo(() => getMix(progress, QUIZ_IDS), [progress, today]);
  const [quizOpen, setQuizOpen] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);

  const dsa = DSA_PATTERNS.flatMap((p) => p.problems.map((x) => ({ ...x, pattern: p.name }))).find((x) => x.slug === picks.dsa.id)!;
  const sql = ALL_CHALLENGES.find((c) => String(c.id) === picks.sql.id)!;
  const [subject, index] = picks.core.id.split('/');
  const question = QUIZZES[subject].questions[Number(index)];

  const done = { dsa: isPickDone(progress, 'dsa', picks.dsa), sql: isPickDone(progress, 'sql', picks.sql), core: isPickDone(progress, 'core', picks.core) };
  const doneCount = MIX_KINDS.filter((k) => done[k]).length;
  const streak = mixStreak(progress);

  const cards = [
    { kind: 'dsa', area: 'DSA', title: dsa.title, note: `${dsa.difficulty} · ${dsa.pattern}`, action: 'Solve', open: () => onNavigate('dsa', undefined, dsa.slug) },
    { kind: 'sql', area: 'SQL', title: sql.title, note: `${sql.difficulty} · ${sql.concepts[0] ?? 'SQL'}`, action: 'Solve', open: () => onNavigate('questions', sql.id) },
    { kind: 'core', area: 'Core', title: 'One quick question', note: `${QUIZZES[subject].name} · ${question.section}`, action: quizOpen ? 'Close' : 'Answer', open: () => setQuizOpen(!quizOpen) },
  ] as const;

  return (
    <div className="sq-panel">
      <div className="sq-mix-top">
        <div>
          <b>{doneCount === 3 ? 'All three done. See you tomorrow.' : `${doneCount} of 3 done today`}</b>
          <small><Flame size={14} aria-hidden="true" /> {streak === 0 ? 'Finish all three to start a streak' : `${streak}-day mix streak`}</small>
        </div>
        <ol aria-label="Last seven days">
          {mixWeek(progress).map(({ date, done: full }) => (
            <li key={date.getTime()}>
              <small aria-hidden="true">{date.toLocaleDateString('en-US', { weekday: 'narrow' })}</small>
              <span
                role="img"
                aria-label={`${date.toLocaleDateString('en-US', { weekday: 'long' })}: ${full ? 'finished' : 'not finished'}`}
                className={`nb-check ${full ? 'nb-check-on' : ''}`}
              >
                {full && <Check className="w-3.5 h-3.5 stroke-[3]" aria-hidden="true" />}
              </span>
            </li>
          ))}
        </ol>
      </div>
      <div className="sq-grid">
        {cards.map((c) => (
          <button key={c.kind} className="sq-card" onClick={c.open} aria-expanded={c.kind === 'core' ? quizOpen : undefined}>
            <span>
              <small>{c.area}{picks[c.kind].revise ? ' · Revise' : ''}</small>
              <b>{c.title}</b>
              <small>{c.note}</small>
            </span>
            <span className="open">
              {done[c.kind] ? <><Check size={14} className="ok" aria-hidden="true" /> Done</> : <>{c.action} <ArrowRight size={14} aria-hidden="true" /></>}
            </span>
          </button>
        ))}
      </div>
      {quizOpen && (
        <div className="sq-mix-quiz">
          <h3>{question.q}</h3>
          {question.code && <div className="nt-body"><pre tabIndex={0}>{question.code}</pre></div>}
          <QuizOptions
            question={question}
            // Answered earlier today: show the right answer.
            picked={picked ?? (done.core ? question.answer : null)}
            onPick={(option) => {
              setPicked(option);
              onMark(`quiz:${picks.core.id}`, option === question.answer);
            }}
          />
          {(picked !== null || done.core) && (
            <p aria-live="polite">
              {picked !== null && <b>{picked === question.answer ? 'Correct. ' : 'Not quite. It will come back in a later mix. '}</b>}
              {question.why}
            </p>
          )}
        </div>
      )}
    </div>
  );
};
