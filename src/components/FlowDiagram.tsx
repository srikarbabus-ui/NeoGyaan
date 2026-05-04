'use client';

import { useState, useMemo } from 'react';
import ReactFlow, {
  Background,
  Controls,
  MarkerType,
  Position,
  type Edge,
  type Node,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { ChevronLeft, ChevronRight, Play } from 'lucide-react';
import type { FlowDefinition, FlowNodeKind } from '@/lib/types';

/** Visual style per node kind. Keeps diagram colour-coded and consistent. */
const KIND_STYLES: Record<FlowNodeKind, { bg: string; border: string; text: string }> = {
  trigger: { bg: '#1A1A24', border: '#FFB547', text: '#FFD089' },
  action:  { bg: '#1A1A24', border: '#7C5CFF', text: '#B8A4FF' },
  ai:      { bg: '#1A1A24', border: '#3DDC97', text: '#3DDC97' },
  data:    { bg: '#1A1A24', border: '#5C5C70', text: '#A8A8B8' },
  output:  { bg: '#1A1A24', border: '#FF5C7A', text: '#FF5C7A' },
  user:    { bg: '#1A1A24', border: '#A8A8B8', text: '#F5F5FA' },
};

/**
 * FlowDiagram — interactive React-Flow renderer for AI module flows.
 *
 * Includes optional step-through narration: a "Play" button walks the user through
 * the flow in order, highlighting nodes and explaining what happens at each step.
 *
 * Why React Flow: pan, zoom, mobile-friendly, no need to hand-roll SVG layout.
 */
export default function FlowDiagram({ flow }: { flow: FlowDefinition }) {
  const [step, setStep] = useState<number | null>(null); // null = explore mode

  const highlightedIds = useMemo(() => {
    if (step === null || !flow.steps) return null;
    return new Set(flow.steps[step]?.highlight ?? []);
  }, [step, flow.steps]);

  const nodes: Node[] = useMemo(
    () =>
      flow.nodes.map((n) => {
        const s = KIND_STYLES[n.kind];
        const isHighlighted = highlightedIds === null || highlightedIds.has(n.id);
        return {
          id: n.id,
          position: { x: n.x, y: n.y },
          data: { label: <NodeLabel label={n.label} sub={n.sub} /> },
          style: {
            background: s.bg,
            border: `1.5px solid ${s.border}`,
            color: s.text,
            borderRadius: 12,
            padding: 10,
            width: 200,
            opacity: isHighlighted ? 1 : 0.25,
            transition: 'opacity 0.3s',
            fontSize: 12,
          },
          targetPosition: Position.Left,
          sourcePosition: Position.Right,
        };
      }),
    [flow.nodes, highlightedIds]
  );

  const edges: Edge[] = useMemo(
    () =>
      flow.edges.map((e) => {
        const sourceLit = highlightedIds === null || highlightedIds.has(e.source);
        const targetLit = highlightedIds === null || highlightedIds.has(e.target);
        const isLit = sourceLit && targetLit;
        return {
          id: e.id,
          source: e.source,
          target: e.target,
          label: e.label,
          animated: isLit,
          style: {
            stroke: isLit ? '#7C5CFF' : '#5C5C70',
            strokeWidth: 1.5,
            strokeDasharray: e.dashed ? '4 4' : undefined,
            opacity: isLit ? 1 : 0.3,
            transition: 'opacity 0.3s, stroke 0.3s',
          },
          labelStyle: { fill: '#A8A8B8', fontSize: 11 },
          labelBgStyle: { fill: '#13131A' },
          markerEnd: { type: MarkerType.ArrowClosed, color: isLit ? '#7C5CFF' : '#5C5C70' },
        };
      }),
    [flow.edges, highlightedIds]
  );

  const stepTotal = flow.steps?.length ?? 0;
  const onPlay = () => setStep(0);
  const onNext = () => setStep((s) => (s !== null && s + 1 < stepTotal ? s + 1 : s));
  const onPrev = () => setStep((s) => (s !== null && s > 0 ? s - 1 : s));
  const onExit = () => setStep(null);

  return (
    <section className="flex flex-col gap-3">
      <header>
        <h3 className="text-lg font-semibold text-ink">{flow.title}</h3>
        <p className="mt-1 text-sm text-ink-soft">{flow.description}</p>
      </header>

      <div className="h-[420px] overflow-hidden rounded-2xl border border-bg-card bg-bg-soft">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          fitView
          fitViewOptions={{ padding: 0.15 }}
          proOptions={{ hideAttribution: true }}
          nodesDraggable={false}
          nodesConnectable={false}
          elementsSelectable={false}
        >
          <Background color="#2a2a35" gap={18} size={1} />
          <Controls showInteractive={false} className="!bg-bg-card !border-bg-card" />
        </ReactFlow>
      </div>

      {flow.steps && flow.steps.length > 0 ? (
        <div className="rounded-2xl bg-bg-soft p-4">
          {step === null ? (
            <button
              type="button"
              onClick={onPlay}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-accent px-4 py-2.5 text-sm font-medium text-white transition active:scale-[0.97]"
            >
              <Play className="h-4 w-4" aria-hidden /> Play step-by-step ({stepTotal} steps)
            </button>
          ) : (
            <div className="flex flex-col gap-3">
              <p className="text-sm leading-relaxed text-ink">{flow.steps[step].text}</p>
              <div className="flex items-center justify-between gap-2 text-xs">
                <button
                  type="button"
                  onClick={onPrev}
                  disabled={step === 0}
                  className="inline-flex items-center gap-1 rounded-full bg-bg-card px-3 py-1.5 text-ink-soft transition disabled:opacity-30"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden /> Prev
                </button>
                <span className="text-ink-faint tabular-nums">Step {step + 1} / {stepTotal}</span>
                {step + 1 < stepTotal ? (
                  <button
                    type="button"
                    onClick={onNext}
                    className="inline-flex items-center gap-1 rounded-full bg-accent px-3 py-1.5 text-white transition"
                  >
                    Next <ChevronRight className="h-3.5 w-3.5" aria-hidden />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onExit}
                    className="inline-flex items-center gap-1 rounded-full bg-good/20 px-3 py-1.5 text-good transition"
                  >
                    Done
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      ) : null}
    </section>
  );
}

function NodeLabel({ label, sub }: { label: string; sub?: string }) {
  return (
    <div className="flex flex-col">
      <span className="font-semibold leading-tight">{label}</span>
      {sub ? <span className="mt-0.5 text-[10px] text-ink-soft">{sub}</span> : null}
    </div>
  );
}
