'use client';

import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import type { ModuleMeta } from '@/lib/content';

/** Big touch target for the home screen module grid. */
export default function ModuleCard({ meta }: { meta: ModuleMeta }) {
  return (
    <Link
      href={`/${meta.id}`}
      className={[
        'group relative block overflow-hidden rounded-2xl bg-gradient-to-br p-5',
        'shadow-lg shadow-black/30 transition active:scale-[0.98]',
        meta.gradient,
      ].join(' ')}
    >
      <div className="flex items-center justify-between">
        <span className="text-3xl" aria-hidden>{meta.emoji}</span>
        <ChevronRight className="h-5 w-5 text-white/70 transition group-hover:translate-x-0.5" aria-hidden />
      </div>
      <div className="mt-3">
        <h2 className="text-xl font-bold leading-tight text-white">{meta.name}</h2>
        <p className="mt-0.5 text-sm text-white/80">{meta.tagline}</p>
      </div>
      {/* Glossy highlight overlay */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-white/0 via-white/0 to-white/10" aria-hidden />
    </Link>
  );
}
