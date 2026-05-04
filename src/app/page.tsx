'use client';

import { useDailyStreak, useUserState } from '@/lib/hooks';
import { MODULES } from '@/lib/content';
import StreakBar from '@/components/StreakBar';
import ModuleCard from '@/components/ModuleCard';
import DailyDrop from '@/components/DailyDrop';

/**
 * Home screen. The first thing Srikar sees.
 *
 * Layout (mobile-first):
 *  - Greeting with his name
 *  - Streak + XP bar
 *  - Daily Drop card
 *  - 2x2 grid of module cards
 *  - Footer hint about installing the PWA
 */
export default function HomePage() {
  useDailyStreak(); // tick streak once per day on app open
  const { state, hydrated } = useUserState();

  // Don't render the personalised greeting until hydrated, to avoid a flash
  // of "Hi Srikar" → name change on first visit.
  const name = hydrated ? state.name : 'there';
  const isFirstTime = hydrated && state.streak === 0;

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col px-4 pb-20 pt-[env(safe-area-inset-top,16px)]">
      <header className="mt-2 flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-wider text-ink-faint">NeoGyaan</p>
          <h1 className="text-2xl font-bold leading-tight text-ink">
            {isFirstTime ? `Hi ${name}, welcome.` : `Hey ${name}.`}
          </h1>
        </div>
        <StreakBar />
      </header>

      <section className="mt-6">
        <DailyDrop />
      </section>

      <section className="mt-6 flex-1">
        <h2 className="mb-3 text-sm font-medium text-ink-soft">Modules</h2>
        <div className="grid grid-cols-2 gap-3">
          {MODULES.map((m) => (
            <ModuleCard key={m.id} meta={m} />
          ))}
        </div>
      </section>

      <footer className="mt-8 rounded-xl bg-bg-soft p-4 text-center text-xs text-ink-faint">
        Tip: tap the Share button in Safari → &ldquo;Add to Home Screen&rdquo; to install NeoGyaan as an app.
      </footer>
    </main>
  );
}
