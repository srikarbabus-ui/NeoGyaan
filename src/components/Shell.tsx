'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import StreakBar from './StreakBar';

interface ShellProps {
  /** Page title shown in the header. */
  title?: string;
  /** Optional path for the back button; defaults to "/" if `back` is true with no path. */
  back?: boolean | string;
  /** Subtitle shown faintly under the title. */
  subtitle?: string;
  children: React.ReactNode;
}

/**
 * Shared layout shell. Every page composes Shell so the header — back button,
 * title, streak — stays consistent. Mobile-first: max width 480px on phones,
 * comfortably wide on tablets/desktop.
 */
export default function Shell({ title, subtitle, back, children }: ShellProps) {
  const backHref = typeof back === 'string' ? back : '/';
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col px-4 pb-16 pt-[env(safe-area-inset-top,16px)]">
      <header className="mb-4 flex items-center justify-between gap-2 pt-2">
        <div className="flex items-center gap-2">
          {back ? (
            <Link
              href={backHref}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-bg-soft text-ink-soft transition hover:bg-bg-card"
              aria-label="Go back"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
          ) : null}
          {title ? (
            <div>
              <h1 className="text-lg font-semibold leading-tight">{title}</h1>
              {subtitle ? <p className="text-xs text-ink-soft">{subtitle}</p> : null}
            </div>
          ) : null}
        </div>
        <StreakBar compact />
      </header>
      <div className="flex-1">{children}</div>
    </main>
  );
}
