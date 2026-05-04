'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { useUserState } from '@/lib/hooks';
import type { CaseStudy } from '@/lib/types';

/**
 * StoryViewer — vertical-card story-mode for case studies.
 *
 * Behaviour:
 *  - Each panel is one screen.
 *  - Tap right half: next panel. Tap left half: previous.
 *  - Top progress bar shows panel position.
 *  - Final panel: takeaway stamp + XP reward (one-time per case).
 *  - "Twist" panels get a visual emphasis (subtle glow + larger heading).
 */
export default function StoryViewer({ story }: { story: CaseStudy }) {
  const { state, markCaseDone, addXp } = useUserState();
  const [panelIdx, setPanelIdx] = useState(0);
  const total = story.panels.length + 1; // +1 for the takeaway screen

  const isLast = panelIdx === total - 1;
  const onLast = () => {
    if (!state.completedCases.includes(story.id)) {
      markCaseDone(story.id);
      addXp(15); // story completion is worth more than passive cards
    }
  };

  const next = () => {
    if (panelIdx < total - 1) {
      const nextIdx = panelIdx + 1;
      setPanelIdx(nextIdx);
      if (nextIdx === total - 1) onLast();
    }
  };
  const prev = () => panelIdx > 0 && setPanelIdx((i) => i - 1);

  const onTap = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const isLeftHalf = e.clientX - rect.left < rect.width / 2;
    if (isLeftHalf) prev(); else next();
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Progress bars */}
      <div className="flex gap-1" aria-hidden>
        {Array.from({ length: total }).map((_, i) => (
          <div key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-bg-soft">
            <div
              className={[
                'h-full transition-all duration-300',
                i < panelIdx ? 'w-full bg-accent-soft' : i === panelIdx ? 'w-full bg-accent' : 'w-0',
              ].join(' ')}
            />
          </div>
        ))}
      </div>

      <div
        className="relative h-[560px] overflow-hidden rounded-2xl bg-bg-card ring-1 ring-bg-elevated"
        onClick={onTap}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') next();
          else if (e.key === 'ArrowLeft') prev();
        }}
        aria-label={`Story panel ${panelIdx + 1} of ${total}. Tap right to advance, left to go back.`}
      >
        <AnimatePresence mode="wait">
          {!isLast ? (
            <motion.div
              key={panelIdx}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="absolute inset-0 flex flex-col p-6"
            >
              <div className="mb-3 flex items-center gap-2">
                <span className="text-3xl" aria-hidden>{story.hero}</span>
                <p className="text-xs text-ink-soft">{story.subtitle}</p>
              </div>
              <h3
                className={[
                  'text-2xl font-bold leading-tight',
                  story.panels[panelIdx].twist ? 'text-accent-soft' : 'text-ink',
                ].join(' ')}
              >
                {story.panels[panelIdx].heading}
              </h3>
              <p className="mt-3 text-base leading-relaxed text-ink-soft">{story.panels[panelIdx].body}</p>
              {story.panels[panelIdx].highlight ? (
                <div className="mt-4 rounded-xl border border-gold/30 bg-gold/5 p-3">
                  <p className="text-sm font-medium text-gold-soft">{story.panels[panelIdx].highlight}</p>
                </div>
              ) : null}
              {story.panels[panelIdx].twist ? (
                <span className="mt-auto self-start rounded-full bg-accent/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-accent-soft">
                  The twist
                </span>
              ) : null}
            </motion.div>
          ) : (
            <motion.div
              key="takeaway"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center"
            >
              <div className="text-5xl animate-pop" aria-hidden>{story.hero}</div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-accent-soft">Takeaway</p>
              <p className="text-xl font-semibold leading-snug text-ink">{story.takeaway}</p>
              <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-gold/10 px-3 py-1.5 text-xs text-gold-soft">
                <Sparkles className="h-3.5 w-3.5" aria-hidden /> +15 XP for completing this case
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Edge hint chevrons (decorative) */}
        {panelIdx > 0 ? (
          <ChevronLeft className="pointer-events-none absolute left-2 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-faint/60" aria-hidden />
        ) : null}
        {panelIdx < total - 1 ? (
          <ChevronRight className="pointer-events-none absolute right-2 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-faint/60" aria-hidden />
        ) : null}
      </div>

      <p className="text-center text-[11px] text-ink-faint">Tap right to advance · left to go back</p>
    </div>
  );
}
