'use client';

import { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import type { MindMap, MindMapNode } from '@/lib/types';

/**
 * MindMapViewer — vertical, mobile-friendly mind-map alternative.
 *
 * Why not a graphical mind map: on a 380px screen, a real radial mind map is unreadable.
 * A nested expandable tree is the same information, optimised for thumb scroll.
 * Top-level nodes start expanded; deeper nodes start collapsed.
 */
export default function MindMapViewer({ map }: { map: MindMap }) {
  return (
    <article className="rounded-2xl bg-bg-card p-4">
      <h3 className="mb-3 text-lg font-semibold text-ink">{map.title}</h3>
      <Branch node={map.root} depth={0} />
    </article>
  );
}

function Branch({ node, depth }: { node: MindMapNode; depth: number }) {
  const [open, setOpen] = useState(depth < 1); // top-level open, deeper closed
  const hasChildren = node.children && node.children.length > 0;

  return (
    <div className="flex flex-col">
      <button
        type="button"
        onClick={() => hasChildren && setOpen((v) => !v)}
        className={[
          'flex w-full items-start gap-2 rounded-lg py-2 pr-2 text-left transition',
          hasChildren ? 'hover:bg-bg-soft' : 'cursor-default',
        ].join(' ')}
        aria-expanded={hasChildren ? open : undefined}
      >
        <span className="mt-0.5 inline-flex h-5 w-5 flex-shrink-0 items-center justify-center text-ink-faint">
          {hasChildren ? (
            open ? <ChevronDown className="h-4 w-4" aria-hidden /> : <ChevronRight className="h-4 w-4" aria-hidden />
          ) : (
            <span className="h-1.5 w-1.5 rounded-full bg-ink-faint" aria-hidden />
          )}
        </span>
        <span className="flex-1">
          <span
            className={[
              'font-medium',
              depth === 0 ? 'text-base text-accent-soft' : depth === 1 ? 'text-sm text-ink' : 'text-sm text-ink-soft',
            ].join(' ')}
          >
            {node.label}
          </span>
          {node.detail ? <span className="mt-0.5 block text-xs leading-relaxed text-ink-soft">{node.detail}</span> : null}
        </span>
      </button>
      {hasChildren && open ? (
        <div className="ml-4 border-l border-bg-soft pl-3">
          {node.children!.map((c) => (
            <Branch key={c.id} node={c} depth={depth + 1} />
          ))}
        </div>
      ) : null}
    </div>
  );
}
