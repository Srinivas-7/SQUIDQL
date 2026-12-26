import type { UserProgress } from '../types';
import { ALL_CHALLENGES } from '../data/challenges';
import { DSA_SLUGS } from '../data/dsa';
import { setStudyMark } from './storage';

/**
 * Daily Mix: one DSA problem, one SQL problem and one core subject question a day.
 * A finished day is stored as the study mark `mix:2026-12-26`, so it syncs like every other tick.
 */

export const MIX_KINDS = ['dsa', 'sql', 'core'] as const;
export type MixKind = (typeof MIX_KINDS)[number];

export interface MixPick {
  /** Slug, challenge id or quiz question id such as `os/12`. */
  id: string;
  /** Solved before, and back for revision. */
  revise: boolean;
}

interface Mix {
  day: string;
  picks: Record<MixKind, MixPick>;
}

const STORAGE_KEY = 'squidql_daily_mix';
/** New problems come from the next few unsolved ones, so the mix follows the order of the sheet. */
const NEXT_UNSOLVED = 10;
const REVISE_AFTER_DAYS = 7;

/** Local calendar day as 2026-12-26. */
export const dayKey = (date: Date) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((n) => String(n).padStart(2, '0')).join('-');

const daysBefore = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() - days);

/** Day the item was last done, or null. */
function doneDay(progress: UserProgress, kind: MixKind, id: string): string | null {
  if (kind === 'sql') {
    const solved = progress.completedChallenges[Number(id)];
    return solved ? dayKey(new Date(solved.solvedAt)) : null;
  }
  const mark = progress.studyMarks?.[kind === 'dsa' ? `dsa:${id}` : `quiz:${id}`];
  // A quiz question counts as done when it was answered, right or wrong.
  return mark && (mark.done || kind === 'core') ? dayKey(new Date(mark.at)) : null;
}

export const isPickDone = (progress: UserProgress, kind: MixKind, pick: MixPick) => doneDay(progress, kind, pick.id) === dayKey(new Date());

const hash = (text: string) => {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  return (h ^ (h >>> 13)) >>> 0;
};

/** Same day and same list give the same item, also on another device. */
const choose = (ids: string[], day: string) => ids.reduce((best, id) => (hash(day + id) < hash(day + best) ? id : best));

function choosePick(progress: UserProgress, kind: MixKind, ids: string[], now: Date): MixPick {
  const today = dayKey(now);
  const before = (id: string) => {
    const day = doneDay(progress, kind, id);
    return day !== null && day < today ? day : null;
  };
  const fresh = ids.filter((id) => !before(id));
  const old = ids.filter((id) => before(id));

  // Each kind has its turn to revise every third day, so a day has at most one old item.
  const dayNumber = Math.round(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86_400_000);
  const reviseTurn = dayNumber % MIX_KINDS.length === MIX_KINDS.indexOf(kind);
  const missed = kind === 'core' ? old.filter((id) => !progress.studyMarks?.[`quiz:${id}`]?.done) : [];
  const limit = dayKey(daysBefore(now, REVISE_AFTER_DAYS));
  const due = missed.length ? missed : old.filter((id) => before(id)! <= limit);

  if (reviseTurn && due.length) return { id: choose(due, today), revise: true };
  if (fresh.length) return { id: choose(kind === 'core' ? fresh : fresh.slice(0, NEXT_UNSOLVED), today), revise: false };
  return { id: choose(due.length ? due : old, today), revise: true };
}

function readMix(): Mix | null {
  try {
    const mix = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as Mix | null;
    return mix?.day === dayKey(new Date()) ? mix : null;
  } catch {
    return null;
  }
}

/** Today's three items. They are kept for the whole day. */
export function getMix(progress: UserProgress, quizIds: string[]): Mix['picks'] {
  const now = new Date();
  const today = dayKey(now);
  const saved = readMix();
  const lists: Record<MixKind, string[]> = { dsa: DSA_SLUGS, sql: ALL_CHALLENGES.map((c) => String(c.id)), core: quizIds };

  const pick = (kind: MixKind) => {
    const old = saved?.picks[kind];
    // Progress from the cloud can show that a "new" item was solved on an earlier day.
    const day = old && doneDay(progress, kind, old.id);
    const usable = old && lists[kind].includes(old.id) && (old.revise || !day || day === today);
    return usable ? old : choosePick(progress, kind, lists[kind], now);
  };
  const picks = { dsa: pick('dsa'), sql: pick('sql'), core: pick('core') };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ day: today, picks } satisfies Mix));
  } catch (err) {
    console.warn('Could not save the Daily Mix', err);
  }
  return picks;
}

export const isMixDay = (progress: UserProgress, date: Date) => !!progress.studyMarks?.[`mix:${dayKey(date)}`]?.done;

/** Marks today as finished once all three items are done. Called on every progress change. */
export function recordMixDay(progress: UserProgress): UserProgress {
  const mix = readMix();
  if (!mix || isMixDay(progress, new Date())) return progress;
  return MIX_KINDS.every((kind) => isPickDone(progress, kind, mix.picks[kind])) ? setStudyMark(progress, `mix:${mix.day}`, true) : progress;
}

/** Finished days in a row. Today does not break the streak while it is still open. */
export function mixStreak(progress: UserProgress): number {
  const now = new Date();
  let back = isMixDay(progress, now) ? 0 : 1;
  let streak = 0;
  while (isMixDay(progress, daysBefore(now, back))) {
    streak++;
    back++;
  }
  return streak;
}

/** The last seven days, oldest first. */
export const mixWeek = (progress: UserProgress) => {
  const now = new Date();
  return [6, 5, 4, 3, 2, 1, 0].map((n) => {
    const date = daysBefore(now, n);
    return { date, done: isMixDay(progress, date) };
  });
};
