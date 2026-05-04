'use client';

import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, BookOpen, Check, Map as MapIcon, X, Sparkles } from 'lucide-react';
import LessonReader from './LessonReader';
import { useUserState } from '@/lib/hooks';
import type { Curriculum, Chapter, Lesson, ModuleId } from '@/lib/types';

interface Props {
  curriculum: Curriculum;
  moduleId: ModuleId;
}

/* ──────────────────────────────────────────────────────────────────────────
 *  Chapter accent helper. Falls back to chapter number (1..6) so chapters
 *  without an explicit accent still get a colour.
 * ────────────────────────────────────────────────────────────────────────── */
function getAccent(chapter: Chapter): 1 | 2 | 3 | 4 | 5 | 6 {
  if (chapter.accent) return chapter.accent;
  const n = ((chapter.number - 1) % 6) + 1;
  return n as 1 | 2 | 3 | 4 | 5 | 6;
}

const ACCENT: Record<1 | 2 | 3 | 4 | 5 | 6, {
  text: string; textSoft: string; bg: string; bgDim: string; border: string; gradient: string;
}> = {
  1: { text: 'text-ch1', textSoft: 'text-ch1-soft', bg: 'bg-ch1', bgDim: 'bg-ch1-dim', border: 'border-ch1/30', gradient: 'from-ch1/20 to-bg-card' },
  2: { text: 'text-ch2', textSoft: 'text-ch2-soft', bg: 'bg-ch2', bgDim: 'bg-ch2-dim', border: 'border-ch2/30', gradient: 'from-ch2/20 to-bg-card' },
  3: { text: 'text-ch3', textSoft: 'text-ch3-soft', bg: 'bg-ch3', bgDim: 'bg-ch3-dim', border: 'border-ch3/30', gradient: 'from-ch3/20 to-bg-card' },
  4: { text: 'text-ch4', textSoft: 'text-ch4-soft', bg: 'bg-ch4', bgDim: 'bg-ch4-dim', border: 'border-ch4/30', gradient: 'from-ch4/20 to-bg-card' },
  5: { text: 'text-ch5', textSoft: 'text-ch5-soft', bg: 'bg-ch5', bgDim: 'bg-ch5-dim', border: 'border-ch5/30', gradient: 'from-ch5/20 to-bg-card' },
  6: { text: 'text-ch6', textSoft: 'text-ch6-soft', bg: 'bg-ch6', bgDim: 'bg-ch6-dim', border: 'border-ch6/30', gradient: 'from-ch6/20 to-bg-card' },
};

/**
 * CurriculumViewer manages the three views inside the Concepts tab:
 *   1. TOC — list of chapters with progress
 *   2. Chapter overview — list of lessons in that chapter (with hero illustration)
 *   3. Lesson reader — the actual content
 *
 * It also owns the floating "you are here" map button and modal.
 */
export default function CurriculumViewer({ curriculum, moduleId }: Props) {
  const [chapterIdx, setChapterIdx] = useState<number | null>(null);
  const [lessonIdx, setLessonIdx] = useState<number | null>(null);
  const [mapOpen, setMapOpen] = useState(false);

  const view: 'toc' | 'chapter' | 'lesson' =
    chapterIdx === null ? 'toc' : lessonIdx === null ? 'chapter' : 'lesson';

  const chapter: Chapter | null = chapterIdx !== null ? curriculum.chapters[chapterIdx] : null;
  const lesson: Lesson | null = chapter && lessonIdx !== null ? chapter.lessons[lessonIdx] : null;

  const flatLessons = useMemo(
    () => curriculum.chapters.flatMap((c, ci) => c.lessons.map((l, li) => ({ chapter: c, lesson: l, ci, li }))),
    [curriculum]
  );

  const goToLessonById = (lessonId: string) => {
    const found = flatLessons.find((x) => x.lesson.id === lessonId);
    if (found) {
      setChapterIdx(found.ci);
      setLessonIdx(found.li);
      setMapOpen(false);
    }
  };

  const previousLesson = () => {
    if (chapterIdx === null || lessonIdx === null) return;
    if (lessonIdx > 0) setLessonIdx(lessonIdx - 1);
    else if (chapterIdx > 0) {
      const prevCh = chapterIdx - 1;
      setChapterIdx(prevCh);
      setLessonIdx(curriculum.chapters[prevCh].lessons.length - 1);
    }
  };

  const nextLesson = () => {
    if (chapterIdx === null || lessonIdx === null) return;
    const ch = curriculum.chapters[chapterIdx];
    if (lessonIdx < ch.lessons.length - 1) setLessonIdx(lessonIdx + 1);
    else if (chapterIdx < curriculum.chapters.length - 1) {
      setChapterIdx(chapterIdx + 1);
      setLessonIdx(0);
    } else {
      // End of curriculum — return to TOC.
      setChapterIdx(null);
      setLessonIdx(null);
    }
  };

  const isFirst = chapterIdx === 0 && lessonIdx === 0;
  const isLast =
    chapterIdx === curriculum.chapters.length - 1 &&
    lessonIdx !== null &&
    lessonIdx === curriculum.chapters[chapterIdx].lessons.length - 1;

  const accent = chapter ? getAccent(chapter) : 1;

  return (
    <div className="relative">
      {view === 'toc' && (
        <TocView curriculum={curriculum} onPickChapter={(i) => { setChapterIdx(i); setLessonIdx(null); }} />
      )}

      {view === 'chapter' && chapter && (
        <ChapterView
          chapter={chapter}
          chapterIdx={chapterIdx!}
          totalChapters={curriculum.chapters.length}
          accent={accent}
          onPickLesson={(i) => setLessonIdx(i)}
          onBack={() => setChapterIdx(null)}
          onNextChapter={
            chapterIdx! + 1 < curriculum.chapters.length ? () => { setChapterIdx(chapterIdx! + 1); setLessonIdx(null); } : null
          }
          onPrevChapter={chapterIdx! > 0 ? () => { setChapterIdx(chapterIdx! - 1); setLessonIdx(null); } : null}
        />
      )}

      {view === 'lesson' && chapter && lesson && (
        <div>
          <Breadcrumb
            module={curriculum.title}
            chapter={chapter}
            lesson={lesson}
            chapterIdx={chapterIdx!}
            lessonIdx={lessonIdx!}
            totalInChapter={chapter.lessons.length}
            accent={accent}
            onBackToChapter={() => setLessonIdx(null)}
            onBackToToc={() => { setChapterIdx(null); setLessonIdx(null); }}
          />
          <LessonReader lesson={lesson} moduleId={moduleId} accent={accent} />
          <LessonNav onPrev={previousLesson} onNext={nextLesson} disabledPrev={!!isFirst} isLast={!!isLast} accent={accent} />
        </div>
      )}

      {/* Floating "you are here" map button */}
      {view === 'lesson' && (
        <button
          type="button"
          onClick={() => setMapOpen(true)}
          className={`fixed bottom-5 right-5 z-30 inline-flex h-12 w-12 items-center justify-center rounded-full ${ACCENT[accent].bg} text-bg shadow-pop transition active:scale-95`}
          aria-label="Open table of contents map"
          style={{ boxShadow: `0 8px 24px -6px var(--tw-shadow-color, rgba(0,0,0,0.4))` }}
        >
          <MapIcon className="h-5 w-5" aria-hidden />
        </button>
      )}

      {mapOpen && (
        <MapModal
          curriculum={curriculum}
          currentLessonId={lesson?.id ?? null}
          onClose={() => setMapOpen(false)}
          onPick={goToLessonById}
        />
      )}
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
 *  TOC — chapter list with progress + per-chapter accents
 * ────────────────────────────────────────────────────────────────────────── */

function TocView({ curriculum, onPickChapter }: { curriculum: Curriculum; onPickChapter: (i: number) => void }) {
  const { state, hydrated } = useUserState();
  const totalLessons = curriculum.chapters.reduce((s, c) => s + c.lessons.length, 0);
  const completed = hydrated ? curriculum.chapters.flatMap((c) => c.lessons).filter((l) => state.completedLessons.includes(l.id)).length : 0;
  const overallPct = Math.round((completed / totalLessons) * 100);

  return (
    <div className="flex flex-col gap-5 animate-fade-in">
      {/* Hero card — module intro + overall progress */}
      <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-accent/15 via-bg-card to-bg-card p-5 ring-1 ring-accent/20">
        <p className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.15em] text-accent-soft">
          <BookOpen className="h-3.5 w-3.5" aria-hidden /> Curriculum
        </p>
        <h2 className="mt-2 text-[22px] font-bold leading-tight tracking-tight text-ink">{curriculum.title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">{curriculum.intro}</p>
        <div className="mt-4 flex items-center gap-3">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-bg-elevated">
            <div className="h-full bg-accent transition-all" style={{ width: `${overallPct}%` }} />
          </div>
          <span className="text-[11px] font-medium tabular-nums text-ink-soft">
            {completed}/{totalLessons} done
          </span>
        </div>
      </div>

      <ol className="flex flex-col gap-3">
        {curriculum.chapters.map((ch, i) => {
          const a = ACCENT[getAccent(ch)];
          const total = ch.lessons.length;
          const done = hydrated ? ch.lessons.filter((l) => state.completedLessons.includes(l.id)).length : 0;
          const pct = Math.round((done / total) * 100);
          const isComplete = done === total;
          return (
            <li key={ch.id}>
              <button
                type="button"
                onClick={() => onPickChapter(i)}
                className={`group relative block w-full overflow-hidden rounded-2xl bg-bg-card p-4 pl-5 text-left shadow-card transition active:scale-[0.99] hover:bg-bg-elevated`}
              >
                {/* Thick left edge in chapter colour — most visible accent */}
                <div className={`absolute inset-y-0 left-0 w-1.5 ${a.bg}`} aria-hidden />
                {/* Soft corner glow — adds warmth without overwhelming text */}
                <div className={`absolute -right-12 -top-12 h-32 w-32 rounded-full ${a.bgDim} blur-2xl`} aria-hidden />

                <div className="relative flex items-start gap-3">
                  <span className={`flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl ${a.bgDim} text-2xl ring-2 ${a.border} shadow-elevated`} aria-hidden>
                    {ch.emoji ?? ch.number}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className={`text-[10.5px] font-bold uppercase tracking-[0.15em] ${a.text}`}>Chapter {ch.number}</p>
                      {isComplete ? <Check className={`h-3.5 w-3.5 ${a.text}`} aria-hidden /> : null}
                    </div>
                    <h3 className="mt-0.5 text-[17px] font-bold leading-tight text-ink">{ch.title}</h3>
                    <p className="mt-1 line-clamp-2 text-[13px] leading-snug text-ink-soft">{ch.description}</p>
                  </div>
                  <ChevronRight className={`mt-1 h-4 w-4 flex-shrink-0 ${a.textSoft} transition group-hover:translate-x-0.5`} aria-hidden />
                </div>
                <div className="relative mt-3 flex items-center gap-3">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-bg">
                    <div className={`h-full ${a.bg} transition-all`} style={{ width: `${pct}%` }} />
                  </div>
                  <span className={`text-[10.5px] font-semibold tabular-nums ${pct > 0 ? a.textSoft : 'text-ink-faint'}`}>{done}/{total}</span>
                </div>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
 *  Chapter view — header + lesson list
 * ────────────────────────────────────────────────────────────────────────── */

function ChapterView({ chapter, chapterIdx, totalChapters, accent, onPickLesson, onBack, onNextChapter, onPrevChapter }: {
  chapter: Chapter;
  chapterIdx: number;
  totalChapters: number;
  accent: 1 | 2 | 3 | 4 | 5 | 6;
  onPickLesson: (i: number) => void;
  onBack: () => void;
  onNextChapter: (() => void) | null;
  onPrevChapter: (() => void) | null;
}) {
  const { state, hydrated } = useUserState();
  const a = ACCENT[accent];
  return (
    <div className="flex flex-col gap-4 animate-fade-in">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1 self-start text-xs text-ink-soft transition hover:text-ink"
      >
        <ChevronLeft className="h-3.5 w-3.5" aria-hidden /> All chapters
      </button>

      <header className={`overflow-hidden rounded-3xl bg-gradient-to-br ${a.gradient} p-5 ring-1 ${a.border}`}>
        <p className={`text-[10.5px] font-bold uppercase tracking-[0.15em] ${a.textSoft}`}>
          Chapter {chapter.number} of {totalChapters}
        </p>
        <h2 className="mt-1.5 flex items-center gap-2.5 text-[22px] font-bold tracking-tight text-ink">
          <span className="text-xl" aria-hidden>{chapter.emoji}</span> {chapter.title}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">{chapter.description}</p>

        {chapter.heroSvg ? (
          <div className="mt-4 flex aspect-[16/8] items-center justify-center overflow-hidden rounded-2xl bg-bg/30 backdrop-blur-sm">
            <div className="h-full w-full" dangerouslySetInnerHTML={{ __html: chapter.heroSvg }} />
          </div>
        ) : null}
      </header>

      <ol className="flex flex-col gap-2">
        {chapter.lessons.map((lesson, i) => {
          const done = hydrated && state.completedLessons.includes(lesson.id);
          return (
            <li key={lesson.id}>
              <button
                type="button"
                onClick={() => onPickLesson(i)}
                className="group flex w-full items-center gap-3 rounded-2xl bg-bg-card p-3.5 text-left ring-1 ring-bg-elevated transition hover:bg-bg-elevated active:scale-[0.99]"
              >
                <span
                  className={[
                    'flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold',
                    done ? `${a.bgDim} ${a.text} ring-1 ${a.border}` : 'bg-bg-elevated text-ink-soft',
                  ].join(' ')}
                  aria-hidden
                >
                  {done ? <Check className="h-4 w-4" /> : `${chapter.number}.${i + 1}`}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium leading-tight text-ink">{lesson.title}</p>
                  {lesson.subtitle ? <p className="mt-0.5 line-clamp-1 text-[11.5px] text-ink-faint">{lesson.subtitle}</p> : null}
                </div>
                {lesson.estimatedMinutes ? (
                  <span className="text-[10px] tabular-nums text-ink-faint">{lesson.estimatedMinutes}m</span>
                ) : null}
                <ChevronRight className="h-4 w-4 flex-shrink-0 text-ink-faint" aria-hidden />
              </button>
            </li>
          );
        })}
      </ol>

      <div className="flex items-center justify-between gap-2 pt-2">
        <button
          type="button"
          onClick={onPrevChapter ?? undefined}
          disabled={!onPrevChapter}
          className="inline-flex items-center gap-1 rounded-full bg-bg-card px-3 py-1.5 text-xs text-ink-soft ring-1 ring-bg-elevated transition disabled:opacity-30"
        >
          <ChevronLeft className="h-3.5 w-3.5" aria-hidden /> Prev chapter
        </button>
        <button
          type="button"
          onClick={onNextChapter ?? undefined}
          disabled={!onNextChapter}
          className="inline-flex items-center gap-1 rounded-full bg-bg-card px-3 py-1.5 text-xs text-ink-soft ring-1 ring-bg-elevated transition disabled:opacity-30"
        >
          Next chapter <ChevronRight className="h-3.5 w-3.5" aria-hidden />
        </button>
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
 *  Breadcrumb + lesson navigation
 * ────────────────────────────────────────────────────────────────────────── */

function Breadcrumb({ module, chapter, lesson, chapterIdx, lessonIdx, totalInChapter, accent, onBackToChapter, onBackToToc }: {
  module: string;
  chapter: Chapter;
  lesson: Lesson;
  chapterIdx: number;
  lessonIdx: number;
  totalInChapter: number;
  accent: 1 | 2 | 3 | 4 | 5 | 6;
  onBackToChapter: () => void;
  onBackToToc: () => void;
}) {
  const a = ACCENT[accent];
  void chapterIdx; void lesson;
  return (
    <nav className="mb-4 flex items-center gap-1.5 text-[11px]" aria-label="Breadcrumb">
      <button onClick={onBackToToc} className="text-ink-faint transition hover:text-ink-soft">{module}</button>
      <span className="text-ink-faint" aria-hidden>›</span>
      <button onClick={onBackToChapter} className="text-ink-faint transition hover:text-ink-soft">Ch {chapter.number}</button>
      <span className="text-ink-faint" aria-hidden>›</span>
      <span className={`rounded-full ${a.bgDim} px-2 py-0.5 font-bold tabular-nums ${a.textSoft}`}>
        {chapter.number}.{lessonIdx + 1}
      </span>
      <span className="ml-auto text-[10px] tabular-nums text-ink-faint">{lessonIdx + 1} / {totalInChapter}</span>
    </nav>
  );
}

function LessonNav({ onPrev, onNext, disabledPrev, isLast, accent }: {
  onPrev: () => void; onNext: () => void; disabledPrev: boolean; isLast: boolean; accent: 1 | 2 | 3 | 4 | 5 | 6;
}) {
  const a = ACCENT[accent];
  return (
    <div className="mt-6 flex items-center gap-3">
      <button
        type="button"
        onClick={onPrev}
        disabled={disabledPrev}
        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-bg-card px-4 py-3 text-sm text-ink-soft ring-1 ring-bg-elevated transition disabled:opacity-30"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden /> Previous
      </button>
      <button
        type="button"
        onClick={onNext}
        className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-full ${a.bg} px-4 py-3 text-sm font-semibold text-bg transition active:scale-95`}
      >
        {isLast ? (<><Sparkles className="h-4 w-4" aria-hidden /> Finish</>) : (<>Next <ChevronRight className="h-4 w-4" aria-hidden /></>)}
      </button>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
 *  Map modal — full TOC with "you are here" highlight
 * ────────────────────────────────────────────────────────────────────────── */

function MapModal({ curriculum, currentLessonId, onClose, onPick }: {
  curriculum: Curriculum;
  currentLessonId: string | null;
  onClose: () => void;
  onPick: (lessonId: string) => void;
}) {
  const { state, hydrated } = useUserState();
  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-center bg-black/70 backdrop-blur-md animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Curriculum map"
    >
      <div
        className="w-full max-w-md rounded-t-3xl bg-bg-card p-5 pb-8 shadow-2xl ring-1 ring-bg-elevated"
        style={{ maxHeight: '85vh', overflowY: 'auto' }}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="mb-5 flex items-center justify-between">
          <div>
            <p className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.15em] text-accent-soft">
              <MapIcon className="h-3.5 w-3.5" aria-hidden /> You are here
            </p>
            <h3 className="mt-1 text-lg font-bold tracking-tight text-ink">{curriculum.title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-bg-elevated text-ink-soft transition active:scale-95"
            aria-label="Close map"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        <ol className="flex flex-col gap-4">
          {curriculum.chapters.map((ch) => {
            const a = ACCENT[getAccent(ch)];
            return (
              <li key={ch.id}>
                <p className={`mb-2 flex items-center gap-1.5 text-xs font-bold ${a.textSoft}`}>
                  <span aria-hidden>{ch.emoji}</span> Ch {ch.number}: {ch.title}
                </p>
                <ul className={`ml-1 flex flex-col gap-0.5 border-l-2 ${a.border} pl-3`}>
                  {ch.lessons.map((l, i) => {
                    const isCurrent = l.id === currentLessonId;
                    const done = hydrated && state.completedLessons.includes(l.id);
                    return (
                      <li key={l.id}>
                        <button
                          type="button"
                          onClick={() => onPick(l.id)}
                          className={[
                            'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition',
                            isCurrent
                              ? `${a.bgDim} ${a.textSoft} ring-1 ${a.border}`
                              : done
                                ? 'text-ink-soft hover:bg-bg-elevated'
                                : 'text-ink hover:bg-bg-elevated',
                          ].join(' ')}
                        >
                          <span className="text-[10px] tabular-nums text-ink-faint">{ch.number}.{i + 1}</span>
                          <span className="flex-1 line-clamp-1">{l.title}</span>
                          {isCurrent ? (
                            <span className={`rounded-full ${a.bg} px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-bg`}>Now</span>
                          ) : done ? (
                            <Check className={`h-3.5 w-3.5 ${a.text}`} aria-hidden />
                          ) : null}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
