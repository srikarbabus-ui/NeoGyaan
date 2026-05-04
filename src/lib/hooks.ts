'use client';

/**
 * React hooks layer — wraps the storage module for use in client components.
 *
 * WHY THIS EXISTS:
 * Components shouldn't call localStorage directly — they'd break server-side rendering
 * (Next.js renders pages on the server first). This file provides:
 *  - `useUserState`: reactive access to the persisted user state
 *  - `useDailyStreak`: ticks the streak once per day on app load
 *
 * BOTH are SSR-safe: they hydrate on the client only, falling back to defaults during SSR.
 */

import { useCallback, useEffect, useState } from 'react';
import {
  addXp as _addXp,
  loadState,
  recordAnswer as _recordAnswer,
  resetState as _resetState,
  saveState,
  tickStreak as _tickStreak,
} from './storage';
import type { UserState } from './types';

/** Reactive global state hook. Hydrates on mount; updates persist to localStorage. */
export function useUserState(): {
  state: UserState;
  hydrated: boolean;
  addXp: (amount: number) => void;
  recordAnswer: (quizId: string, correct: boolean) => void;
  markCardSeen: (cardId: string) => void;
  markCaseDone: (caseId: string) => void;
  markLessonDone: (lessonId: string) => void;
  setName: (name: string) => void;
  reset: () => void;
} {
  // Start with the SSR-safe default state so the server-rendered HTML matches the first client render.
  const [state, setState] = useState<UserState>(() => loadState());
  const [hydrated, setHydrated] = useState(false);

  // After mount, load the real state from localStorage. This avoids a hydration mismatch.
  useEffect(() => {
    setState(loadState());
    setHydrated(true);
  }, []);

  // Persist on every change (after hydration).
  useEffect(() => {
    if (hydrated) saveState(state);
  }, [state, hydrated]);

  const addXp = useCallback((amount: number) => setState((s) => _addXp(s, amount)), []);
  const recordAnswer = useCallback(
    (quizId: string, correct: boolean) => setState((s) => _recordAnswer(s, quizId, correct)),
    []
  );
  const markCardSeen = useCallback((cardId: string) => {
    setState((s) => (s.seenCards.includes(cardId) ? s : { ...s, seenCards: [...s.seenCards, cardId] }));
  }, []);
  const markCaseDone = useCallback((caseId: string) => {
    setState((s) => (s.completedCases.includes(caseId) ? s : { ...s, completedCases: [...s.completedCases, caseId] }));
  }, []);
  const markLessonDone = useCallback((lessonId: string) => {
    setState((s) => (s.completedLessons.includes(lessonId) ? s : { ...s, completedLessons: [...s.completedLessons, lessonId] }));
  }, []);
  const setName = useCallback((name: string) => setState((s) => ({ ...s, name })), []);
  const reset = useCallback(() => {
    _resetState();
    setState(loadState());
  }, []);

  return { state, hydrated, addXp, recordAnswer, markCardSeen, markCaseDone, markLessonDone, setName, reset };
}

/** Ensures the streak gets ticked exactly once per day, on first app load. */
export function useDailyStreak(): void {
  useEffect(() => {
    const s = loadState();
    const next = _tickStreak(s);
    if (next !== s) saveState(next);
  }, []);
}
