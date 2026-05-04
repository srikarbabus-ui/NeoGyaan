'use client';

import { useState } from 'react';
import Shell from './Shell';
import SwipeDeck from './SwipeDeck';
import QuizRunner from './QuizRunner';
import StoryViewer from './StoryViewer';
import CurriculumViewer from './CurriculumViewer';
import { getModule, getModuleMeta } from '@/lib/content';
import type { ModuleId } from '@/lib/types';

type TabKey = 'concepts' | 'cards' | 'quizzes' | 'cases';

/**
 * Module hub. Shows tabs based on what content exists for the module:
 *  - Concepts: full curriculum (textbook-style, with chapters/lessons). NEW.
 *  - Cards: legacy fact-card swipe deck. Shown if module has no curriculum yet.
 *  - Cases: case-study story mode.
 *  - Quizzes: multi-choice with feedback.
 *
 * The AI module is the first to ship with a full curriculum. Other modules still
 * use Cards as their primary content surface and will get curricula incrementally.
 */
export default function ModulePage({ id }: { id: ModuleId }) {
  const meta = getModuleMeta(id);
  const bundle = getModule(id);

  // Build tab order based on availability, preferring Concepts when present.
  const tabs: TabKey[] = [];
  if (bundle.curriculum)                         tabs.push('concepts');
  if (!bundle.curriculum && bundle.cards.length) tabs.push('cards');
  if (bundle.cases?.length)                      tabs.push('cases');
  if (bundle.quizzes.length)                     tabs.push('quizzes');

  const [tab, setTab] = useState<TabKey>(tabs[0] ?? 'cards');
  const [caseIdx, setCaseIdx] = useState(0);

  const labels: Record<TabKey, string> = {
    concepts: 'Concepts',
    cards: 'Cards',
    quizzes: 'Quizzes',
    cases: 'Cases',
  };

  return (
    <Shell title={meta.name} subtitle={meta.tagline} back>
      <div className="no-scrollbar mb-4 flex gap-2 overflow-x-auto" role="tablist" aria-label="Module sections">
        {tabs.map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={[
              'flex-shrink-0 rounded-full px-3.5 py-1.5 text-sm transition',
              tab === t ? 'bg-accent text-white' : 'bg-bg-soft text-ink-soft',
            ].join(' ')}
          >
            {labels[t]}
          </button>
        ))}
      </div>

      {tab === 'concepts' && bundle.curriculum && (
        <CurriculumViewer curriculum={bundle.curriculum} moduleId={id} />
      )}

      {tab === 'cards' && <SwipeDeck cards={bundle.cards} />}

      {tab === 'quizzes' && <QuizRunner questions={bundle.quizzes} />}

      {tab === 'cases' && bundle.cases ? (
        <div className="flex flex-col gap-4">
          <CarouselNav
            current={caseIdx}
            total={bundle.cases.length}
            label={bundle.cases[caseIdx].title}
            onPrev={() => setCaseIdx((i) => Math.max(0, i - 1))}
            onNext={() => setCaseIdx((i) => Math.min(bundle.cases!.length - 1, i + 1))}
          />
          <StoryViewer key={bundle.cases[caseIdx].id} story={bundle.cases[caseIdx]} />
        </div>
      ) : null}
    </Shell>
  );
}

function CarouselNav({ current, total, label, onPrev, onNext }: {
  current: number; total: number; label: string;
  onPrev: () => void; onNext: () => void;
}) {
  return (
    <div className="flex items-center justify-between rounded-xl bg-bg-soft px-3 py-2 text-sm">
      <button
        type="button"
        onClick={onPrev}
        disabled={current === 0}
        className="rounded-full px-2 py-1 text-ink-soft transition disabled:opacity-30"
        aria-label="Previous"
      >
        ←
      </button>
      <div className="flex-1 px-2 text-center">
        <p className="line-clamp-1 text-xs font-medium text-ink">{label}</p>
        <p className="text-[10px] text-ink-faint tabular-nums">{current + 1} / {total}</p>
      </div>
      <button
        type="button"
        onClick={onNext}
        disabled={current === total - 1}
        className="rounded-full px-2 py-1 text-ink-soft transition disabled:opacity-30"
        aria-label="Next"
      >
        →
      </button>
    </div>
  );
}
