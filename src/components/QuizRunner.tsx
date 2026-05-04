'use client';

import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, RotateCcw, X } from 'lucide-react';
import { useUserState } from '@/lib/hooks';
import type { QuizQuestion } from '@/lib/types';

interface Props {
  questions: QuizQuestion[];
}

/**
 * QuizRunner — runs through a set of questions one at a time.
 *
 * Behaviour:
 *  1. Show question + options.
 *  2. User taps an option. Show immediate feedback: green for correct, red for wrong.
 *  3. Show explanation. (Always — right or wrong, learning happens on the explanation.)
 *  4. "Next" button advances. XP awarded based on difficulty (1/2/3 → 5/10/15 XP).
 *  5. Records answer for spaced-repetition scheduling.
 *
 * Order: spaced-repetition due questions first, then unseen, then already-correct (review).
 */
export default function QuizRunner({ questions }: Props) {
  const { state, recordAnswer, addXp, hydrated } = useUserState();
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState({ right: 0, wrong: 0 });

  // Sort: due-for-review first (wrong + scheduled), then unseen, then already-correct.
  const ordered = useMemo(() => {
    if (!hydrated) return questions;
    const wrongSet = new Set(state.wrongQuizzes);
    const correctSet = new Set(state.correctQuizzes);
    const wrong = questions.filter((q) => wrongSet.has(q.id));
    const unseen = questions.filter((q) => !wrongSet.has(q.id) && !correctSet.has(q.id));
    const right = questions.filter((q) => correctSet.has(q.id));
    return [...wrong, ...unseen, ...right];
  }, [questions, state.wrongQuizzes, state.correctQuizzes, hydrated]);

  if (ordered.length === 0) {
    return <p className="rounded-xl bg-bg-soft p-6 text-center text-ink-soft">No quizzes yet. Add some in the JSON file.</p>;
  }
  if (index >= ordered.length) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-2xl bg-bg-soft p-8 text-center animate-fade-in">
        <div className="text-4xl" aria-hidden>🏁</div>
        <p className="text-lg font-semibold">Set complete</p>
        <p className="text-sm text-ink-soft">{score.right} right · {score.wrong} wrong</p>
        <button
          type="button"
          onClick={() => { setIndex(0); setPicked(null); setScore({ right: 0, wrong: 0 }); }}
          className="inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-sm font-medium text-white transition hover:bg-accent/90"
        >
          <RotateCcw className="h-4 w-4" aria-hidden /> Restart
        </button>
      </div>
    );
  }

  const q = ordered[index];
  const answered = picked !== null;
  const correct = answered && picked === q.correct;

  const onPick = (i: number) => {
    if (answered) return;
    setPicked(i);
    const isCorrect = i === q.correct;
    recordAnswer(q.id, isCorrect);
    if (isCorrect) {
      const xpReward = (q.difficulty ?? 1) * 5;
      addXp(xpReward);
      setScore((s) => ({ ...s, right: s.right + 1 }));
    } else {
      setScore((s) => ({ ...s, wrong: s.wrong + 1 }));
    }
  };

  const next = () => {
    setPicked(null);
    setIndex((i) => i + 1);
  };

  return (
    <motion.div
      key={q.id}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className="flex flex-col gap-4"
    >
      <div className="flex items-center justify-between text-xs text-ink-faint">
        <span className="tabular-nums">Question {index + 1} / {ordered.length}</span>
        <span className="rounded-full bg-bg-soft px-2 py-0.5">
          Difficulty: {'★'.repeat(q.difficulty ?? 1)}
        </span>
      </div>

      <h3 className="text-lg font-semibold leading-snug text-ink">{q.q}</h3>

      <div className="flex flex-col gap-2.5" role="radiogroup" aria-label="Answer options">
        {q.options.map((opt, i) => {
          const isCorrectOption = i === q.correct;
          const isPicked = i === picked;
          const showState = answered && (isCorrectOption || isPicked);
          return (
            <button
              key={i}
              type="button"
              role="radio"
              aria-checked={isPicked}
              disabled={answered}
              onClick={() => onPick(i)}
              className={[
                'flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition',
                showState
                  ? isCorrectOption
                    ? 'border-good/60 bg-good/10 text-ink'
                    : 'border-bad/60 bg-bad/10 text-ink'
                  : 'border-bg-elevated bg-bg-card text-ink hover:bg-bg-elevated ring-1 ring-bg-elevated',
                answered && !showState ? 'opacity-50' : '',
              ].join(' ')}
            >
              <span
                className={[
                  'flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full text-[11px] font-bold',
                  showState
                    ? isCorrectOption
                      ? 'bg-good text-bg'
                      : 'bg-bad text-bg'
                    : 'bg-bg-soft text-ink-soft',
                ].join(' ')}
                aria-hidden
              >
                {showState ? (isCorrectOption ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />) : String.fromCharCode(65 + i)}
              </span>
              <span className="flex-1">{opt}</span>
            </button>
          );
        })}
      </div>

      {answered ? (
        <div
          className={[
            'rounded-xl p-4 text-sm leading-relaxed animate-fade-in',
            correct ? 'border border-good/30 bg-good/5 text-ink' : 'border border-accent/30 bg-accent/5 text-ink',
          ].join(' ')}
          role="status"
          aria-live="polite"
        >
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider">
            {correct ? `Correct · +${(q.difficulty ?? 1) * 5} XP` : 'Not quite'}
          </p>
          <p>{q.explain}</p>
        </div>
      ) : null}

      {answered ? (
        <button
          type="button"
          onClick={next}
          className="inline-flex h-12 items-center justify-center rounded-full bg-accent text-sm font-medium text-white transition active:scale-[0.97]"
        >
          Next question
        </button>
      ) : null}
    </motion.div>
  );
}
