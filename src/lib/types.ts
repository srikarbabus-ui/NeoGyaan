/**
 * NeoGyaan — Content type definitions.
 *
 * WHY THIS FILE EXISTS (read me first if you're a future Claude):
 * Every piece of learning content in this app lives as JSON in `src/content/`.
 * These types describe the shape of that JSON. TypeScript enforces them at build time,
 * which means: you cannot accidentally ship a malformed card / quiz / case study —
 * `npm run build` will refuse to compile. This is the safety rail that lets the app
 * be edited on Pro/free Claude tiers without breaking.
 *
 * WHEN YOU ADD CONTENT: just append to the JSON file. Don't change these types
 * unless you genuinely need a new field — and if you do, add it as optional (`?`)
 * so existing entries stay valid.
 */

export type ModuleId = 'brand' | 'product' | 'ai' | 'rbi';

/* ────────────────────────────────────────────────────────────────────────── */
/*  FACT CARDS — the swipe deck (Tinder-style fact feed)                      */
/* ────────────────────────────────────────────────────────────────────────── */

/** A single swipe card. Designed for 5-15 seconds of attention. */
export interface FactCard {
  /** Stable id (e.g. "brand-nano-positioning"). Must be globally unique. */
  id: string;
  /** Short bold headline. Keep under 70 chars for one-line mobile display. */
  title: string;
  /** 2-4 sentence body. Keep under 280 chars to fit one screen on iPhone 13. */
  body: string;
  /** Optional kicker shown as small uppercase text above the title. */
  hook?: string;
  /** Sub-topic tag for filtering (e.g. "positioning", "pricing", "history"). */
  tag?: string;
  /** "Why this matters today" footer — connects history to current relevance. */
  whyToday?: string;
  /** Optional source attribution displayed faintly. */
  source?: string;
}

/* ────────────────────────────────────────────────────────────────────────── */
/*  QUIZ QUESTIONS                                                            */
/* ────────────────────────────────────────────────────────────────────────── */

export interface QuizQuestion {
  id: string;
  /** The question text. */
  q: string;
  /** 2-5 answer options. */
  options: string[];
  /** Index of the correct option in `options`. */
  correct: number;
  /** Explanation shown after answering (always shown, right or wrong). */
  explain: string;
  /** Optional sub-topic for spaced-repetition grouping. */
  tag?: string;
  /** 1 = easy, 2 = medium, 3 = hard. Drives XP awarded. */
  difficulty?: 1 | 2 | 3;
}

/* ────────────────────────────────────────────────────────────────────────── */
/*  CASE STUDIES — Instagram-story-style 5-7 panel swipe                      */
/* ────────────────────────────────────────────────────────────────────────── */

export interface StoryPanel {
  heading: string;
  body: string;
  /** Optional pull-quote or stat shown in larger type. */
  highlight?: string;
  /** Marks the "twist / reveal" panel — UI emphasises it visually. */
  twist?: boolean;
}

export interface CaseStudy {
  id: string;
  title: string;
  subtitle: string;
  /** Single emoji used as the cover graphic (keeps bundle small, no images). */
  hero: string;
  panels: StoryPanel[];
  /** One-line lesson stamped at the end. */
  takeaway: string;
  tags?: string[];
}

/* ────────────────────────────────────────────────────────────────────────── */
/*  AI MODULE — interactive flow diagrams (rendered with React Flow)          */
/* ────────────────────────────────────────────────────────────────────────── */

export type FlowNodeKind = 'trigger' | 'action' | 'ai' | 'data' | 'output' | 'user';

export interface FlowNodeDef {
  id: string;
  label: string;
  sub?: string;
  kind: FlowNodeKind;
  /** Position for React Flow. */
  x: number;
  y: number;
}

export interface FlowEdgeDef {
  id: string;
  source: string;
  target: string;
  label?: string;
  /** Optional dashed style for "data flowing back" edges. */
  dashed?: boolean;
}

export interface FlowStep {
  /** Node ids highlighted in this step. */
  highlight: string[];
  /** Narration shown below the diagram for this step. */
  text: string;
}

export interface FlowDefinition {
  id: string;
  title: string;
  description: string;
  nodes: FlowNodeDef[];
  edges: FlowEdgeDef[];
  /** Optional ordered narration for play-through mode. */
  steps?: FlowStep[];
}

/* ────────────────────────────────────────────────────────────────────────── */
/*  RBI / IRDA — mind maps                                                    */
/* ────────────────────────────────────────────────────────────────────────── */

export interface MindMapNode {
  id: string;
  label: string;
  detail?: string;
  children?: MindMapNode[];
}

export interface MindMap {
  id: string;
  title: string;
  root: MindMapNode;
}

/* ────────────────────────────────────────────────────────────────────────── */
/*  CURRICULUM — the new "Concepts" tab (textbook-style structured learning)  */
/* ────────────────────────────────────────────────────────────────────────── */

/**
 * A lesson body is built from typed content blocks. We use blocks (not markdown)
 * so future Claude can edit content without worrying about parsing rules — and
 * so TypeScript catches schema errors at build time.
 *
 * To extend: add a new variant to this union, then handle it in LessonReader.tsx.
 */
export type ContentBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'heading'; level: 2 | 3; text: string }
  | { type: 'callout'; kind: 'info' | 'fact' | 'warning' | 'whyToday'; title?: string; text: string }
  | { type: 'quote'; text: string; attribution?: string }
  | { type: 'list'; ordered?: boolean; items: string[] }
  | { type: 'timeline'; events: { year: string; event: string; tag?: string }[] }
  | { type: 'comparison'; left: { label: string; points: string[] }; right: { label: string; points: string[] } }
  | { type: 'tree'; root: TreeNodeBlock }     // e.g. "where AI sits in CS"
  | { type: 'flow'; flowId: string }          // embed a FlowDefinition by id
  | { type: 'mindmap'; mapId: string }        // embed a MindMap by id
  | { type: 'keyTerms'; terms: { term: string; definition: string }[] }
  /** Big-number callout — a single arresting statistic. e.g. "100M | users in 2 months | fastest in software history" */
  | { type: 'stat'; value: string; label: string; detail?: string }
  /** Inline SVG illustration. Stored as a raw SVG string with a caption. Use sparingly — only where a picture genuinely teaches more than text. */
  | { type: 'illustration'; svg: string; caption?: string; aspect?: 'wide' | 'square' | 'tall' }
  /** Highlighted analogy block — visually distinct from regular callouts so "think of it like…" moments stand out. */
  | { type: 'analogy'; title?: string; text: string }
  /** Scenario / "picture this" — sets a vivid scene before introducing a concept. */
  | { type: 'scenario'; text: string }
  /** Numbered steps with brief descriptions. Like a list but each step has a title + body. */
  | { type: 'steps'; items: { title: string; text: string }[] };

export interface TreeNodeBlock {
  label: string;
  detail?: string;
  highlight?: boolean;             // mark the "you are here" node in a tree visual
  children?: TreeNodeBlock[];
}

export interface Lesson {
  id: string;
  title: string;
  subtitle?: string;
  estimatedMinutes?: number;
  body: ContentBlock[];
  /** One-line takeaway shown at the bottom. */
  takeaway?: string;
}

export interface Chapter {
  id: string;
  number: number;
  title: string;
  description: string;
  emoji?: string;
  /** Tailwind chapter-colour token id (1-6). Maps to ch1..ch6 colour family. Defaults by chapter index. */
  accent?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Optional inline SVG (raw markup) for the chapter intro hero. Kept tiny — abstract geometry, not photo-realistic. */
  heroSvg?: string;
  lessons: Lesson[];
}

export interface Curriculum {
  moduleId: ModuleId;
  title: string;
  /** One-paragraph intro shown above the table of contents. */
  intro: string;
  chapters: Chapter[];
}

/* ────────────────────────────────────────────────────────────────────────── */
/*  PROGRESS / STATE (stored in localStorage)                                 */
/* ────────────────────────────────────────────────────────────────────────── */

export interface UserState {
  /** First name shown on the home screen greeting. */
  name: string;
  /** Total XP earned. */
  xp: number;
  /** Current consecutive-day streak. */
  streak: number;
  /** ISO date (YYYY-MM-DD) of the last day the user opened the app. */
  lastOpen: string | null;
  /** Set of card ids the user has seen. */
  seenCards: string[];
  /** Set of quiz ids the user has answered correctly. */
  correctQuizzes: string[];
  /** Set of quiz ids the user has answered wrong (queued for spaced repetition). */
  wrongQuizzes: string[];
  /** Set of case study ids completed. */
  completedCases: string[];
  /** Set of lesson ids the user has finished reading. */
  completedLessons: string[];
  /** Per-quiz next-due timestamp for spaced repetition (ms since epoch). */
  reviewSchedule: Record<string, number>;
}
