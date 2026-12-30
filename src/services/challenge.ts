import type { Difficulty, UserProgress } from '../types';
import { ALL_CHALLENGES } from '../data/challenges';
import { DSA_PATTERNS, DSA_SLUGS } from '../data/dsa';
import { CHALLENGE_KEY, isStudied } from './storage';

/**
 * The 40-day challenge: five problems a day, in the order of the DSA sheet.
 * Accepting it is stored as a study mark, so the start day syncs like every other mark.
 */

export const CHALLENGE_DAYS = 40;
export const PER_DAY = 5;
/** A new day starts at 5 AM local time, so a late night still counts for the day before. */
const START_HOUR = 5;

export interface ChallengeProblem {
  title: string;
  difficulty: Difficulty;
  note: string;
  /** One of the two is set. */
  slug?: string;
  sqlId?: number;
}

const dsaProblems: ChallengeProblem[] = DSA_SLUGS.map((slug) => {
  const pattern = DSA_PATTERNS.find((p) => p.problems.some((x) => x.slug === slug))!;
  const { title, difficulty } = pattern.problems.find((x) => x.slug === slug)!;
  return { slug, title, difficulty, note: pattern.name };
});
const sqlProblems: ChallengeProblem[] = ALL_CHALLENGES.map((c) => ({ sqlId: c.id, title: c.title, difficulty: c.difficulty, note: 'SQL' }));

// The sheet is one problem short of 200, so SQL problems fill the last places.
const PROBLEMS = [...dsaProblems, ...sqlProblems].slice(0, CHALLENGE_DAYS * PER_DAY);

/** Kept in the browser history with a problem that was opened from the challenge, so Back returns there. */
export const FROM_CHALLENGE = { from: 'challenge' };
export const cameFromChallenge = () => window.history.state?.from === FROM_CHALLENGE.from;

/** The five problems of a day. Days start at 1. */
export const problemsOf = (day: number) => PROBLEMS.slice((day - 1) * PER_DAY, day * PER_DAY);

export const isSolved = (progress: UserProgress, p: ChallengeProblem) =>
  p.slug ? isStudied(progress, `dsa:${p.slug}`) : !!progress.completedChallenges[p.sqlId!];

export const solvedOn = (progress: UserProgress, day: number) => problemsOf(day).filter((p) => isSolved(progress, p)).length;

export const totalSolved = (progress: UserProgress) => PROBLEMS.filter((p) => isSolved(progress, p)).length;

/** Today's day of the challenge, from 1 to 40, or null when it is not accepted yet. */
export function challengeDay(progress: UserProgress, now = new Date()): number | null {
  const mark = progress.studyMarks?.[CHALLENGE_KEY];
  if (!mark?.done) return null;
  const start = new Date(mark.at);
  const dayOf = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate() - (d.getHours() < START_HOUR ? 1 : 0));
  const passed = Math.round((dayOf(now) - dayOf(start)) / 86_400_000);
  return Math.min(CHALLENGE_DAYS, Math.max(1, passed + 1));
}

/** The time the next five problems open. */
export function nextDayStart(now = new Date()): number {
  return new Date(now).setHours(now.getHours() < START_HOUR ? START_HOUR : START_HOUR + 24, 0, 0, 0);
}
