/**
 * Persistence layer — wraps localStorage with safe defaults and a typed API.
 *
 * Why localStorage (not Supabase / Firebase / a real DB):
 *  1. Zero infra cost — Srikar uses this on his iPhone, alone. No multi-device sync needed for v1.
 *  2. Works fully offline. No login flow, no auth headaches.
 *  3. Trade-off: clearing Safari data resets progress. Acceptable for v1.
 *     If Srikar ever wants sync, swap this file for a Supabase-backed equivalent —
 *     the rest of the app talks ONLY to the functions exported here, so the swap is one file.
 *
 * STREAK RULES (kept simple on purpose):
 *  - Open today, never opened before        → streak = 1
 *  - Opened yesterday                        → streak += 1
 *  - Opened today already                    → no change
 *  - Last open was 2+ days ago               → streak resets to 1
 */

import type { UserState } from './types';

const KEY = 'neogyaan:state:v1';

const DEFAULT_STATE: UserState = {
  name: 'Srikar',
  xp: 0,
  streak: 0,
  lastOpen: null,
  seenCards: [],
  correctQuizzes: [],
  wrongQuizzes: [],
  completedCases: [],
  completedLessons: [],
  reviewSchedule: {},
};

/** SSR-safe: returns defaults during server render, real state on client. */
export function loadState(): UserState {
  if (typeof window === 'undefined') return { ...DEFAULT_STATE };
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULT_STATE };
    const parsed = JSON.parse(raw) as Partial<UserState>;
    // Merge with defaults so newly-added fields don't break old saves.
    return { ...DEFAULT_STATE, ...parsed };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

export function saveState(state: UserState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* quota exceeded or private mode — silently degrade */
  }
}

export function resetState(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(KEY);
}

/* ────────────────────────────────────────────────────────────────────────── */
/*  Date helpers                                                              */
/* ────────────────────────────────────────────────────────────────────────── */

export function today(): string {
  // YYYY-MM-DD in local time (intentionally not UTC — streak should match user's calendar day).
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function dayDiff(a: string, b: string): number {
  const [ay, am, ad] = a.split('-').map(Number);
  const [by, bm, bd] = b.split('-').map(Number);
  const ams = Date.UTC(ay, am - 1, ad);
  const bms = Date.UTC(by, bm - 1, bd);
  return Math.round((bms - ams) / 86_400_000);
}

/* ────────────────────────────────────────────────────────────────────────── */
/*  Streak / XP                                                               */
/* ────────────────────────────────────────────────────────────────────────── */

/** Call once when the user opens the app for the day. Returns the updated state. */
export function tickStreak(state: UserState): UserState {
  const t = today();
  if (state.lastOpen === t) return state; // already counted today
  let streak = state.streak;
  if (state.lastOpen === null) {
    streak = 1;
  } else {
    const diff = dayDiff(state.lastOpen, t);
    if (diff === 1) streak += 1;
    else if (diff > 1) streak = 1;
    // diff <= 0 (clock weirdness) → leave streak alone
  }
  return { ...state, streak, lastOpen: t };
}

export function addXp(state: UserState, amount: number): UserState {
  return { ...state, xp: state.xp + Math.max(0, amount) };
}

/* ────────────────────────────────────────────────────────────────────────── */
/*  Spaced repetition (lightweight Leitner-ish scheduler)                     */
/* ────────────────────────────────────────────────────────────────────────── */

const INTERVALS_HOURS = [24, 72, 168, 336, 720]; // 1d, 3d, 7d, 14d, 30d

/** Marks a quiz answered. Updates correct/wrong sets and schedules next review. */
export function recordAnswer(state: UserState, quizId: string, correct: boolean): UserState {
  const seen = (s: string[]) => Array.from(new Set([...s, quizId]));
  const drop = (s: string[]) => s.filter((id) => id !== quizId);

  const next = { ...state };
  if (correct) {
    next.correctQuizzes = seen(next.correctQuizzes);
    next.wrongQuizzes = drop(next.wrongQuizzes);
  } else {
    next.wrongQuizzes = seen(next.wrongQuizzes);
    next.correctQuizzes = drop(next.correctQuizzes);
  }

  // Determine next review interval — wrong answers come back fast, correct ones space out.
  const prevDue = state.reviewSchedule[quizId];
  const now = Date.now();
  let stage = 0;
  if (prevDue) {
    // crude: each successful review bumps the stage
    stage = correct ? Math.min(INTERVALS_HOURS.length - 1, getStage(prevDue, now) + 1) : 0;
  } else if (correct) {
    stage = 1;
  }
  const hours = correct ? INTERVALS_HOURS[stage] : 6; // wrong → re-show in 6 hours
  next.reviewSchedule = { ...next.reviewSchedule, [quizId]: now + hours * 3_600_000 };
  return next;
}

function getStage(dueAt: number, now: number): number {
  // Reverse-engineer current stage from the gap. Good enough for a v1 scheduler.
  const remainingHrs = Math.max(0, (dueAt - now) / 3_600_000);
  for (let i = INTERVALS_HOURS.length - 1; i >= 0; i--) {
    if (remainingHrs >= INTERVALS_HOURS[i] / 2) return i;
  }
  return 0;
}

/** Returns quiz ids that are due for review now (i.e. the spaced-repetition queue). */
export function dueForReview(state: UserState, allIds: string[]): string[] {
  const now = Date.now();
  return allIds.filter((id) => {
    const due = state.reviewSchedule[id];
    return due !== undefined && due <= now;
  });
}
