'use client';

import Link from 'next/link';
import { Sparkles } from 'lucide-react';
import { useUserState } from '@/lib/hooks';
import { pickDailyCard } from '@/lib/content';
import { useMemo } from 'react';

/** Picks one card per day to feature on the home screen. */
export default function DailyDrop() {
  const { state, hydrated } = useUserState();
  const pick = useMemo(() => pickDailyCard(state.seenCards), [state.seenCards]);

  if (!hydrated) return <div className="h-32 rounded-2xl bg-bg-soft" aria-hidden />;
  if (!pick) return null;

  return (
    <Link
      href={`/${pick.module}`}
      className="block rounded-2xl border border-accent/30 bg-gradient-to-br from-accent/10 to-bg-card p-4 transition active:scale-[0.99]"
      aria-label={`Daily Drop card: ${pick.card.title}`}
    >
      <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-accent-soft">
        <Sparkles className="h-3 w-3" aria-hidden /> Daily Drop
      </div>
      {pick.card.hook ? (
        <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-faint">{pick.card.hook}</p>
      ) : null}
      <h3 className="mt-1 text-base font-semibold leading-snug text-ink">{pick.card.title}</h3>
      <p className="mt-2 line-clamp-3 text-sm text-ink-soft">{pick.card.body}</p>
      <p className="mt-3 text-xs text-accent-soft">Open {pick.module} module →</p>
    </Link>
  );
}
