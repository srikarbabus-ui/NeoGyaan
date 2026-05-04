'use client';

import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useTransform } from 'framer-motion';
import { Check, RefreshCw, X } from 'lucide-react';
import { useUserState } from '@/lib/hooks';
import type { FactCard } from '@/lib/types';

/**
 * SwipeDeck — Tinder-style fact-card stack.
 *
 * Behaviour:
 *  - Top card is draggable left/right.
 *  - Drag past +/-100px (or a velocity threshold) → card flies away, next card revealed.
 *  - Tap "Next" button does the same thing without dragging.
 *  - When the deck empties, show a reset CTA.
 *
 * The XP reward is intentionally tiny per card (1 XP) — cards are passive consumption.
 * Quizzes give larger rewards because they require active recall.
 */
export default function SwipeDeck({ cards }: { cards: FactCard[] }) {
  const { addXp, markCardSeen, state, hydrated } = useUserState();
  const [index, setIndex] = useState(0);
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 0, 200], [-12, 0, 12]);
  const opacity = useTransform(x, [-220, -100, 0, 100, 220], [0, 1, 1, 1, 0]);

  // Sort: unseen cards first, then seen. Stable order within each group.
  const ordered = useMemo(() => {
    if (!hydrated) return cards;
    const seen = new Set(state.seenCards);
    const unseen = cards.filter((c) => !seen.has(c.id));
    const already = cards.filter((c) => seen.has(c.id));
    return [...unseen, ...already];
  }, [cards, state.seenCards, hydrated]);

  if (ordered.length === 0) {
    return <p className="rounded-xl bg-bg-soft p-6 text-center text-ink-soft">No cards yet. Add some in <code className="text-accent-soft">src/content/</code>.</p>;
  }

  const advance = () => {
    const card = ordered[index];
    if (card) {
      markCardSeen(card.id);
      addXp(1);
    }
    x.set(0);
    setIndex((i) => i + 1);
  };

  if (index >= ordered.length) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-2xl bg-bg-soft p-8 text-center animate-fade-in">
        <div className="text-4xl" aria-hidden>🎉</div>
        <p className="text-lg font-semibold">You&rsquo;ve gone through them all.</p>
        <p className="text-sm text-ink-soft">Add more cards in the JSON file, or come back tomorrow — your streak grows daily.</p>
        <button
          type="button"
          onClick={() => setIndex(0)}
          className="inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-sm font-medium text-white transition hover:bg-accent/90"
        >
          <RefreshCw className="h-4 w-4" aria-hidden /> Restart the deck
        </button>
      </div>
    );
  }

  const card = ordered[index];
  const upcoming = ordered.slice(index + 1, index + 3);

  return (
    <div className="relative flex flex-col items-stretch gap-4">
      <div className="relative h-[520px] sm:h-[480px]">
        {/* Background "next" cards (visual depth) */}
        {upcoming.map((c, i) => (
          <div
            key={c.id}
            className="absolute inset-0 rounded-2xl bg-bg-card shadow-card ring-1 ring-bg-elevated"
            style={{
              transform: `translateY(${(i + 1) * 8}px) scale(${1 - (i + 1) * 0.03})`,
              opacity: 1 - (i + 1) * 0.25,
              zIndex: -1 - i,
            }}
            aria-hidden
          />
        ))}

        <AnimatePresence mode="popLayout">
          <motion.article
            key={card.id}
            className="absolute inset-0 flex flex-col rounded-2xl bg-bg-card p-6 shadow-card ring-1 ring-bg-elevated"
            style={{ x, rotate, opacity }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            onDragEnd={(_, info) => {
              if (Math.abs(info.offset.x) > 100 || Math.abs(info.velocity.x) > 500) {
                advance();
              } else {
                x.set(0);
              }
            }}
            initial={{ scale: 0.96, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ x: x.get() > 0 ? 600 : -600, opacity: 0, transition: { duration: 0.2 } }}
            whileTap={{ cursor: 'grabbing' }}
          >
            {card.hook ? (
              <span className="self-start rounded-full bg-accent/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-accent-soft">
                {card.hook}
              </span>
            ) : null}
            <h3 className="mt-3 text-2xl font-bold leading-tight text-ink">{card.title}</h3>
            <p className="mt-3 text-base leading-relaxed text-ink-soft">{card.body}</p>
            {card.whyToday ? (
              <div className="mt-auto rounded-xl border border-accent/20 bg-accent/5 p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-accent-soft">Why this matters today</p>
                <p className="mt-1 text-sm text-ink">{card.whyToday}</p>
              </div>
            ) : null}
            {card.source ? <p className="mt-3 text-[11px] text-ink-faint">{card.source}</p> : null}
          </motion.article>
        </AnimatePresence>
      </div>

      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={advance}
          className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-bg-soft text-ink-soft transition active:scale-[0.97]"
          aria-label="Skip card"
        >
          <X className="h-4 w-4" /> Skip
        </button>
        <span className="text-xs tabular-nums text-ink-faint">{index + 1} / {ordered.length}</span>
        <button
          type="button"
          onClick={advance}
          className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-accent text-white transition active:scale-[0.97]"
          aria-label="Mark as read and continue"
        >
          Got it <Check className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
