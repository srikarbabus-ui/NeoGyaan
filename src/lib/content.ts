/**
 * Content registry — central import point for all baked-in JSON content.
 *
 * WHY THIS EXISTS:
 * Pages don't import JSON directly. They go through this file. That means:
 *  - Future Claude can add a new module by editing one file (this one), not 12.
 *  - Tree-shaking still works because we use static imports.
 *  - If you swap from JSON to a backend later, only this file changes.
 *
 * HOW TO ADD CONTENT:
 *  - Edit the relevant JSON in src/content/<module>/
 *  - The TypeScript types in src/lib/types.ts will catch shape errors at build time.
 *  - No need to touch this file unless you're adding a brand-new module.
 */

import type {
  CaseStudy,
  Curriculum,
  FactCard,
  FlowDefinition,
  MindMap,
  ModuleId,
  QuizQuestion,
} from './types';

import brandCards from '@/content/brand/cards.json';
import brandQuizzes from '@/content/brand/quizzes.json';
import brandCases from '@/content/brand/cases.json';
import brandCurriculum from '@/content/brand/curriculum.json';

import productCards from '@/content/product/cards.json';
import productQuizzes from '@/content/product/quizzes.json';
import productCases from '@/content/product/cases.json';
import productCurriculum from '@/content/product/curriculum.json';

import aiCurriculum from '@/content/ai/curriculum.json';
import aiCards from '@/content/ai/cards.json';
import aiQuizzes from '@/content/ai/quizzes.json';
import aiCases from '@/content/ai/cases.json';
import aiFlows from '@/content/ai/flows.json';

import rbiCards from '@/content/rbi/cards.json';
import rbiQuizzes from '@/content/rbi/quizzes.json';
import rbiMindmaps from '@/content/rbi/mindmaps.json';
import rbiCurriculum from '@/content/rbi/curriculum.json';

export interface ModuleMeta {
  id: ModuleId;
  name: string;
  tagline: string;
  emoji: string;
  /** Tailwind gradient classes for the home-screen module card. */
  gradient: string;
}

export const MODULES: ModuleMeta[] = [
  { id: 'brand',   name: 'Brand',   tagline: 'Positioning, perception, power',  emoji: '🎯', gradient: 'from-fuchsia-500 to-purple-600' },
  { id: 'product', name: 'Product', tagline: 'Build the right thing',           emoji: '🧱', gradient: 'from-cyan-500 to-blue-600' },
  { id: 'ai',      name: 'AI',      tagline: 'Connect the dots, build agents', emoji: '🧠', gradient: 'from-emerald-500 to-teal-600' },
  { id: 'rbi',     name: 'RBI/IRDA', tagline: 'GA, Banking, Budget — quizzes', emoji: '🏦', gradient: 'from-amber-500 to-orange-600' },
];

interface ContentBundle {
  cards: FactCard[];
  quizzes: QuizQuestion[];
  cases?: CaseStudy[];
  flows?: FlowDefinition[];
  mindmaps?: MindMap[];
  curriculum?: Curriculum;
}

/** Cast through `unknown` because TS can't statically widen JSON literals to the 1|2|3 type. */
const cast = <T>(j: unknown): T => j as T;

const REGISTRY: Record<ModuleId, ContentBundle> = {
  brand: {
    cards: cast<FactCard[]>(brandCards),
    quizzes: cast<QuizQuestion[]>(brandQuizzes),
    cases: cast<CaseStudy[]>(brandCases),
    curriculum: cast<Curriculum>(brandCurriculum),
  },
  product: {
    cards: cast<FactCard[]>(productCards),
    quizzes: cast<QuizQuestion[]>(productQuizzes),
    cases: cast<CaseStudy[]>(productCases),
    curriculum: cast<Curriculum>(productCurriculum),
  },
  ai: {
    cards: cast<FactCard[]>(aiCards),
    quizzes: cast<QuizQuestion[]>(aiQuizzes),
    cases: cast<CaseStudy[]>(aiCases),
    flows: cast<FlowDefinition[]>(aiFlows),
    curriculum: cast<Curriculum>(aiCurriculum),
  },
  rbi: {
    cards: cast<FactCard[]>(rbiCards),
    quizzes: cast<QuizQuestion[]>(rbiQuizzes),
    mindmaps: cast<MindMap[]>(rbiMindmaps),
    curriculum: cast<Curriculum>(rbiCurriculum),
  },
};

export function getModule(id: ModuleId): ContentBundle {
  return REGISTRY[id];
}

export function getModuleMeta(id: ModuleId): ModuleMeta {
  const m = MODULES.find((x) => x.id === id);
  if (!m) throw new Error(`Unknown module: ${id}`);
  return m;
}

/** Pick a single "Daily Drop" card pseudo-randomly but stable for the day. */
export function pickDailyCard(seenIds: string[]): { module: ModuleId; card: FactCard } | null {
  const all: { module: ModuleId; card: FactCard }[] = [];
  for (const meta of MODULES) {
    for (const card of REGISTRY[meta.id].cards) {
      if (!seenIds.includes(card.id)) all.push({ module: meta.id, card });
    }
  }
  if (all.length === 0) {
    // Fallback: pick from all, ignoring "seen".
    for (const meta of MODULES) {
      for (const card of REGISTRY[meta.id].cards) all.push({ module: meta.id, card });
    }
  }
  if (all.length === 0) return null;
  // Stable seed = days since epoch.
  const seed = Math.floor(Date.now() / 86_400_000);
  return all[seed % all.length];
}
