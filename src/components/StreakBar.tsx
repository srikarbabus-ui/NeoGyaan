'use client';

import { Flame, Sparkles } from 'lucide-react';
import { useUserState } from '@/lib/hooks';

/**
 * Streak + XP indicator. Renders nothing until the user state has hydrated
 * to avoid a hydration mismatch (server doesn't know the streak count).
 */
export default function StreakBar({ compact = false }: { compact?: boolean }) {
  const { state, hydrated } = useUserState();
  if (!hydrated) {
    // Reserve the same height to prevent layout shift.
    return <div className={compact ? 'h-7' : 'h-9'} aria-hidden />;
  }
  const streak = state.streak;
  const xp = state.xp;

  return (
    <div
      className={[
        'inline-flex items-center gap-3 rounded-full bg-bg-soft px-3 py-1.5',
        compact ? 'text-xs' : 'text-sm',
      ].join(' ')}
      aria-label={`Streak ${streak} days, ${xp} XP`}
    >
      <span className="inline-flex items-center gap-1 text-gold">
        <Flame className={compact ? 'h-3.5 w-3.5' : 'h-4 w-4'} aria-hidden />
        <span className="font-semibold tabular-nums">{streak}</span>
      </span>
      <span className="h-3 w-px bg-ink-faint/50" aria-hidden />
      <span className="inline-flex items-center gap-1 text-accent-soft">
        <Sparkles className={compact ? 'h-3.5 w-3.5' : 'h-4 w-4'} aria-hidden />
        <span className="font-semibold tabular-nums">{xp}</span>
        <span className="text-ink-soft">XP</span>
      </span>
    </div>
  );
}
