'use client';

import { useEffect } from 'react';
import {
  Sparkles, Info, AlertTriangle, Lightbulb, Clock,
  Quote as QuoteIcon, ArrowRight, Compass,
} from 'lucide-react';
import { useUserState } from '@/lib/hooks';
import type { ContentBlock, Lesson, TreeNodeBlock, ModuleId } from '@/lib/types';
import FlowDiagram from './FlowDiagram';
import MindMapViewer from './MindMapViewer';
import { getModule } from '@/lib/content';

interface Props {
  lesson: Lesson;
  /** Used to resolve flow/mindmap references inside content blocks. */
  moduleId: ModuleId;
  /** Per-chapter accent (1-6). Drives the colour token used in lesson header pill etc. */
  accent?: 1 | 2 | 3 | 4 | 5 | 6;
}

/* ──────────────────────────────────────────────────────────────────────────
 *  Chapter accent → Tailwind class lookup. Tailwind needs static class names
 *  (it can't compose them at runtime), so we keep this as an explicit map.
 *  Adding a new chapter? Add a row here AND the colour token in tailwind.config.
 * ────────────────────────────────────────────────────────────────────────── */
const ACCENT_CLASSES: Record<1 | 2 | 3 | 4 | 5 | 6, {
  text: string; textSoft: string; bg: string; bgDim: string; border: string; ring: string;
}> = {
  1: { text: 'text-ch1', textSoft: 'text-ch1-soft', bg: 'bg-ch1', bgDim: 'bg-ch1-dim', border: 'border-ch1/30', ring: 'ring-ch1/40' },
  2: { text: 'text-ch2', textSoft: 'text-ch2-soft', bg: 'bg-ch2', bgDim: 'bg-ch2-dim', border: 'border-ch2/30', ring: 'ring-ch2/40' },
  3: { text: 'text-ch3', textSoft: 'text-ch3-soft', bg: 'bg-ch3', bgDim: 'bg-ch3-dim', border: 'border-ch3/30', ring: 'ring-ch3/40' },
  4: { text: 'text-ch4', textSoft: 'text-ch4-soft', bg: 'bg-ch4', bgDim: 'bg-ch4-dim', border: 'border-ch4/30', ring: 'ring-ch4/40' },
  5: { text: 'text-ch5', textSoft: 'text-ch5-soft', bg: 'bg-ch5', bgDim: 'bg-ch5-dim', border: 'border-ch5/30', ring: 'ring-ch5/40' },
  6: { text: 'text-ch6', textSoft: 'text-ch6-soft', bg: 'bg-ch6', bgDim: 'bg-ch6-dim', border: 'border-ch6/30', ring: 'ring-ch6/40' },
};

/**
 * Renders a single Lesson — title, body, takeaway. Body is a list of ContentBlocks
 * (each block = one self-contained visual or text element). The variety of block types
 * is what keeps lessons from feeling like text walls.
 *
 * On first render of a lesson the user hasn't completed, we auto-mark it done and
 * award +10 XP. This happens once per lesson per user (we check completedLessons).
 */
export default function LessonReader({ lesson, moduleId, accent = 1 }: Props) {
  const { state, addXp, markLessonDone, hydrated } = useUserState();
  const isCompleted = hydrated && state.completedLessons.includes(lesson.id);
  const a = ACCENT_CLASSES[accent];

  useEffect(() => {
    if (!hydrated) return;
    if (state.completedLessons.includes(lesson.id)) return;
    markLessonDone(lesson.id);
    addXp(10);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson.id, hydrated]);

  return (
    <article className="flex flex-col gap-6 pb-10 animate-slide-up">
      <header>
        {lesson.estimatedMinutes ? (
          <span className={`inline-flex items-center gap-1 rounded-full ${a.bgDim} px-2.5 py-1 text-[11px] font-medium ${a.textSoft}`}>
            <Clock className="h-3 w-3" aria-hidden /> {lesson.estimatedMinutes} min read
          </span>
        ) : null}
        <h1 className="mt-3 text-[26px] font-bold leading-[1.15] tracking-tight text-ink">{lesson.title}</h1>
        {lesson.subtitle ? <p className="mt-2 text-base leading-snug text-ink-soft">{lesson.subtitle}</p> : null}
      </header>

      <div className="flex flex-col gap-5 text-[15.5px] leading-[1.65] text-ink">
        {lesson.body.map((block, i) => (
          <BlockRenderer key={i} block={block} moduleId={moduleId} accent={accent} />
        ))}
      </div>

      {lesson.takeaway ? (
        <div className={`mt-2 overflow-hidden rounded-2xl border ${a.border} bg-gradient-to-br from-bg-card to-bg-soft p-5`}>
          <p className={`flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.15em] ${a.textSoft}`}>
            <Sparkles className="h-3.5 w-3.5" aria-hidden /> Takeaway
          </p>
          <p className="mt-2 text-[15.5px] font-medium leading-snug text-ink">{lesson.takeaway}</p>
        </div>
      ) : null}

      {isCompleted ? (
        <p className="text-center text-[11px] text-ink-faint">
          <Sparkles className="mr-1 inline h-3 w-3" aria-hidden /> Lesson complete · +10 XP
        </p>
      ) : null}
    </article>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
 *  BlockRenderer — one styled treatment per ContentBlock variant
 * ────────────────────────────────────────────────────────────────────────── */

function BlockRenderer({
  block, moduleId, accent,
}: { block: ContentBlock; moduleId: ModuleId; accent: 1 | 2 | 3 | 4 | 5 | 6 }) {
  const a = ACCENT_CLASSES[accent];

  switch (block.type) {
    case 'paragraph':
      return <p>{block.text}</p>;

    case 'heading':
      return block.level === 2 ? (
        <h2 className="mt-3 flex items-center gap-2 text-[19px] font-semibold tracking-tight text-ink">
          <span className={`inline-block h-4 w-1 rounded-full ${a.bg}`} aria-hidden />
          {block.text}
        </h2>
      ) : (
        <h3 className="text-base font-semibold tracking-tight text-ink">{block.text}</h3>
      );

    case 'callout': {
      const styles: Record<typeof block.kind, { bg: string; border: string; icon: React.ReactNode; tagText: string; label: string }> = {
        info:     { bg: 'bg-accent/[0.06]', border: 'border-accent/25', icon: <Info className="h-4 w-4" />,           tagText: 'text-accent-soft', label: 'Note' },
        fact:     { bg: 'bg-good/[0.06]',   border: 'border-good/25',   icon: <Lightbulb className="h-4 w-4" />,      tagText: 'text-good',         label: 'Did you know' },
        warning:  { bg: 'bg-bad/[0.06]',    border: 'border-bad/25',    icon: <AlertTriangle className="h-4 w-4" />,  tagText: 'text-bad',          label: 'Heads up' },
        whyToday: { bg: 'bg-gold/[0.06]',   border: 'border-gold/25',   icon: <Sparkles className="h-4 w-4" />,       tagText: 'text-gold',         label: 'Why this matters today' },
      };
      const s = styles[block.kind];
      return (
        <aside className={`rounded-2xl border ${s.border} ${s.bg} p-4`}>
          <p className={`flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.12em] ${s.tagText}`}>
            {s.icon} {block.title ?? s.label}
          </p>
          <p className="mt-2 text-[14.5px] leading-relaxed text-ink">{block.text}</p>
        </aside>
      );
    }

    case 'quote':
      return (
        <figure className="relative rounded-2xl bg-bg-card p-5">
          <QuoteIcon className={`absolute -top-1 left-3 h-7 w-7 ${a.text} opacity-30`} aria-hidden />
          <blockquote className="relative pl-8">
            <p className="text-[15.5px] italic leading-relaxed text-ink">&ldquo;{block.text}&rdquo;</p>
            {block.attribution ? <figcaption className="mt-2 text-xs text-ink-faint">— {block.attribution}</figcaption> : null}
          </blockquote>
        </figure>
      );

    case 'list':
      return block.ordered ? (
        <ol className="ml-5 list-decimal space-y-2 marker:text-ink-faint">
          {block.items.map((it, i) => <li key={i} className="pl-1">{it}</li>)}
        </ol>
      ) : (
        <ul className="space-y-1.5">
          {block.items.map((it, i) => (
            <li key={i} className="flex gap-2.5">
              <span className={`mt-2 inline-block h-1.5 w-1.5 flex-shrink-0 rounded-full ${a.bg}`} aria-hidden />
              <span>{it}</span>
            </li>
          ))}
        </ul>
      );

    case 'timeline':
      return (
        <ol className="relative ml-2.5 border-l-2 border-bg-elevated pl-5">
          {block.events.map((e, i) => (
            <li key={i} className="relative mb-4 last:mb-0">
              <span className={`absolute -left-[27px] top-1.5 inline-block h-3 w-3 rounded-full ${a.bg} ring-4 ring-bg`} aria-hidden />
              <div className="flex flex-wrap items-baseline gap-2">
                <p className={`text-xs font-bold tabular-nums ${a.textSoft}`}>{e.year}</p>
                {e.tag ? <span className="rounded-full bg-bg-elevated px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-wider text-ink-faint">{e.tag}</span> : null}
              </div>
              <p className="mt-0.5 text-sm leading-snug text-ink">{e.event}</p>
            </li>
          ))}
        </ol>
      );

    case 'comparison':
      return (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {[block.left, block.right].map((side, i) => (
            <div key={i} className="rounded-2xl bg-bg-card p-4 ring-1 ring-bg-elevated">
              <p className={`mb-3 text-[10.5px] font-bold uppercase tracking-[0.12em] ${i === 0 ? 'text-bad' : 'text-good'}`}>
                {side.label}
              </p>
              <ul className="space-y-2 text-[14px] text-ink">
                {side.points.map((p, j) => (
                  <li key={j} className="flex gap-2">
                    <span className="text-ink-faint">{i === 0 ? '−' : '+'}</span>
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      );

    case 'tree':
      return (
        <div className="rounded-2xl bg-bg-card p-4 ring-1 ring-bg-elevated">
          <TreeRenderer node={block.root} depth={0} accent={accent} />
        </div>
      );

    case 'keyTerms':
      return (
        <dl className="space-y-3 rounded-2xl bg-bg-card p-4 ring-1 ring-bg-elevated">
          {block.terms.map((t, i) => (
            <div key={i} className="flex flex-col gap-0.5">
              <dt className={`text-sm font-bold ${a.textSoft}`}>{t.term}</dt>
              <dd className="text-sm leading-snug text-ink-soft">{t.definition}</dd>
            </div>
          ))}
        </dl>
      );

    case 'flow': {
      const flow = getModule(moduleId).flows?.find((f) => f.id === block.flowId);
      if (!flow) return <FallbackEmbed label={`Missing flow: ${block.flowId}`} />;
      return <FlowDiagram flow={flow} />;
    }

    case 'mindmap': {
      const map = getModule(moduleId).mindmaps?.find((m) => m.id === block.mapId);
      if (!map) return <FallbackEmbed label={`Missing mindmap: ${block.mapId}`} />;
      return <MindMapViewer map={map} />;
    }

    /* ─── New block types ─────────────────────────────────────────────────── */

    case 'stat':
      return (
        <div className={`overflow-hidden rounded-2xl ${a.bgDim} p-5 ring-1 ${a.border}`}>
          <p className={`text-[44px] font-extrabold leading-none tracking-tight ${a.textSoft} tabular-nums`}>
            {block.value}
          </p>
          <p className="mt-2 text-sm font-medium text-ink">{block.label}</p>
          {block.detail ? <p className="mt-1 text-[13px] leading-snug text-ink-soft">{block.detail}</p> : null}
        </div>
      );

    case 'illustration': {
      const aspectClass = block.aspect === 'square' ? 'aspect-square' : block.aspect === 'tall' ? 'aspect-[3/4]' : 'aspect-[16/9]';
      return (
        <figure className="overflow-hidden rounded-2xl bg-bg-card ring-1 ring-bg-elevated">
          <div className={`${aspectClass} flex items-center justify-center bg-gradient-to-br from-bg-card to-bg-soft p-2`}>
            <div className="h-full w-full" dangerouslySetInnerHTML={{ __html: block.svg }} />
          </div>
          {block.caption ? (
            <figcaption className="border-t border-bg-elevated px-4 py-2.5 text-xs text-ink-soft">
              {block.caption}
            </figcaption>
          ) : null}
        </figure>
      );
    }

    case 'analogy':
      return (
        <aside className={`relative overflow-hidden rounded-2xl ${a.bgDim} p-5 ring-1 ${a.border}`}>
          <div className={`absolute inset-y-0 left-0 w-1 ${a.bg}`} aria-hidden />
          <p className={`flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.15em] ${a.textSoft}`}>
            <Compass className="h-3.5 w-3.5" aria-hidden /> {block.title ?? 'Think of it like'}
          </p>
          <p className="mt-2 text-[15px] leading-relaxed text-ink">{block.text}</p>
        </aside>
      );

    case 'scenario':
      return (
        <div className="rounded-2xl border border-dashed border-bg-elevated bg-bg-soft/50 p-5">
          <p className="text-[10.5px] font-bold uppercase tracking-[0.15em] text-ink-faint">Picture this</p>
          <p className="mt-2 text-[15px] italic leading-relaxed text-ink-soft">{block.text}</p>
        </div>
      );

    case 'steps':
      return (
        <ol className="flex flex-col gap-3">
          {block.items.map((step, i) => (
            <li key={i} className="flex gap-3 rounded-2xl bg-bg-card p-3.5 ring-1 ring-bg-elevated">
              <span className={`flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full ${a.bg} text-sm font-bold text-bg`}>
                {i + 1}
              </span>
              <div className="flex-1">
                <p className="text-sm font-semibold text-ink">{step.title}</p>
                <p className="mt-0.5 text-[13.5px] leading-snug text-ink-soft">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      );

    default: {
      // Exhaustiveness check: TS errors here if a ContentBlock variant is unhandled.
      const _exhaustive: never = block;
      void _exhaustive;
      return <FallbackEmbed label="Unknown block type" />;
    }
  }
}

/* ──────────────────────────────────────────────────────────────────────────
 *  Tree renderer — recursive, "you are here" highlight for path nodes
 * ────────────────────────────────────────────────────────────────────────── */

function TreeRenderer({ node, depth, accent }: { node: TreeNodeBlock; depth: number; accent: 1 | 2 | 3 | 4 | 5 | 6 }) {
  const a = ACCENT_CLASSES[accent];
  return (
    <div>
      <div className={[
        'flex items-start gap-2.5 py-1.5',
        node.highlight ? `rounded-lg ${a.bgDim} px-2.5 ring-1 ${a.border}` : '',
      ].join(' ')}>
        <span
          className={[
            'mt-1.5 inline-block flex-shrink-0 rounded-full',
            node.highlight ? `h-2 w-2 ${a.bg}` : 'h-1.5 w-1.5 bg-ink-faint',
          ].join(' ')}
          aria-hidden
        />
        <div className="flex-1 min-w-0">
          <p className={[
            'text-sm leading-tight',
            node.highlight
              ? `font-semibold ${a.textSoft}`
              : depth === 0
                ? 'font-semibold text-ink'
                : 'text-ink-soft',
          ].join(' ')}>
            {node.label}
            {node.highlight ? (
              <span className={`ml-2 inline-flex items-center gap-1 rounded-full ${a.bg} px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-bg`}>
                <ArrowRight className="h-2.5 w-2.5" aria-hidden /> here
              </span>
            ) : null}
          </p>
          {node.detail ? <p className="mt-0.5 text-xs text-ink-faint">{node.detail}</p> : null}
        </div>
      </div>
      {node.children?.length ? (
        <div className="ml-3 border-l border-bg-elevated pl-3">
          {node.children.map((c, i) => <TreeRenderer key={i} node={c} depth={depth + 1} accent={accent} />)}
        </div>
      ) : null}
    </div>
  );
}

function FallbackEmbed({ label }: { label: string }) {
  return <p className="rounded-md bg-bad/10 px-3 py-2 text-xs text-bad">{label}</p>;
}
