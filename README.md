# NeoGyaan

> A personalised learning PWA built for one specific person — Srikar — covering Brand Management, Product Management, AI, and RBI/IRDA exam prep, in a single installable app.

---

## What's new in v2 (May 2026)

- **Layered dark theme.** Replaced the pure-OLED palette with a 5-level elevation system (`bg`, `bg-soft`, `bg-card`, `bg-elevated`, `bg-hover`). Softer base colour, more visual depth — cards now feel raised against the background instead of being one with it.
- **Per-chapter accent colours.** Each chapter in the AI curriculum has its own subtle hue: emerald (Foundations), violet (Learning Revolution), amber (Transformers), cyan (How LLMs Work), rose (Production AI), indigo (Frontier). Chapter cards, breadcrumbs, lesson highlights, timeline dots, and the map modal all theme dynamically.
- **AI module rebuilt.** All 24 lessons rewritten — roughly 2x deeper content, in plain English, with every technical term explained the first time it appears. 285 content blocks across 24 lessons (3.4x denser than v1).
- **New visual block types.** `stat` (big-number callouts), `analogy` (highlighted "think of it like…" blocks), `scenario` ("picture this" framings), `steps` (numbered explanation cards), `illustration` (inline SVG). Schema in `src/lib/types.ts`.
- **Chapter hero illustrations.** Each chapter has a custom abstract SVG hero — nested circles for Foundations, an attention network for Transformers, tokens visualised for How LLMs Work, a starfield for Frontier, etc. Inline, lightweight, themed to the chapter colour.
- **Refined surfaces.** SwipeDeck, QuizRunner, StoryViewer cards now use `ring-1 ring-bg-elevated` for crisp edges in the new layered theme.

---

## ⚡ For future Claude (or any developer who picks this up)

**This README is the bridge.** It exists because this project was bootstrapped in a single conversation with Claude Opus 4.7 on a Max plan, with the explicit understanding that future development would happen on a Pro/free Claude account that has zero context of how or why the codebase was built. **Read this fully before changing anything.** It will save hours.

The intent: build the hard architectural part once (in this Max session), with the data model, components, and content scaffolding all locked in. After this point, ongoing changes — adding cards, fixing copy, tuning UI — can be done by any Claude (Pro or free) with a one-shot prompt because the structure is deterministic and the JSON schema is type-checked.

---

## Why this app exists

Srikar is a former CS engineer (forgot most coding) and IIFT Delhi MBA grad (online during COVID, didn't internalise much). Formerly a genius, currently struggling with attention span (social-media addicted). Hated sales jobs. Loves history, psychology, and surprising facts (his favourite framing: "Tata Nano failed because positioned as cheapest car instead of most affordable car").

He needs to learn four very different things — Brand Management, Product Management, AI fundamentals, and RBI/IRDA banking exam prep — but he won't sit through a course. The bet: turn each topic into bite-sized, swipeable, dopamine-friendly cards + quick quizzes + 5-panel "story-mode" case studies. Like Instagram for studying.

---

## Why these specific design decisions

### Why a PWA (not a native iOS app)
- He uses an iPhone 13. A native app needs Apple Developer Program ($99/yr), Xcode, App Store review, distribution headaches, and ongoing certificate renewals.
- A PWA installs to the iPhone home screen via Safari → Share → "Add to Home Screen" and looks identical to a native app, full-screen, with its own icon.
- Free hosting (Vercel/Netlify/Cloudflare Pages free tiers) keeps running cost at ₹0 forever.
- Updates are instant — no review delay, no version skew. Whatever you push is live.

### Why static JSON content (not a database / API / backend)
- All learning content lives as JSON files in `src/content/<module>/`. Editing is just text editing.
- No server, no database, no auth, no API keys, no recurring costs.
- Trade-off: content updates require a redeploy (which is a 30-second thing on Vercel). Acceptable.
- Future Claude can edit a single JSON file and ship — no backend to think about.

### Why ONE app with FOUR modules (not four separate apps)
- Shared shell, shared progress (streak, XP), shared UI patterns. Build once, learn four times.
- All content uses the same components: SwipeDeck for cards, QuizRunner for quizzes, StoryViewer for case studies. One bug fix benefits everything.
- Adding a fifth module later (e.g. "Personal Finance" or "GD/PI prep") is mostly a content-only task — copy a folder under `src/content/`, add a row in `src/lib/content.ts`, done.

### Why Next.js 14 + Tailwind + TypeScript
- Next.js 14 App Router gives static export, server-side rendering, and good Lighthouse scores out of the box.
- Tailwind keeps styling co-located with the markup (one place to look) and produces tiny CSS bundles via tree-shaking.
- TypeScript catches schema errors at build time, which is critical for the "future Claude edits JSON" workflow — bad data won't compile.

### Why localStorage (not Supabase/Firebase)
- One user, one device. No sync needed. localStorage is fast, free, and offline-first.
- Trade-off: clearing Safari data resets progress. If Srikar ever wants multi-device, swap `src/lib/storage.ts` for a Supabase wrapper. The rest of the app talks only to that file's exports — the swap is one file.

---

## What's in the app

### Home screen
- Personalised greeting ("Hey Srikar.")
- Streak counter + XP (gamification — small numbers, big effect)
- "Daily Drop" card — one fact card per day, picked stably from across all modules
- 2x2 grid of the four modules

### Module pages (Brand / Product / AI / RBI)
Each has tabs:
- **Concepts** (NEW — AI module first, others to follow) — A structured textbook-style curriculum. Chapters → Lessons. Each lesson is rich content (paragraphs, callouts, timelines, comparisons, embedded diagrams). Persistent floating "you are here" map button (bottom-right) opens a modal showing your position in the full table of contents — like a mall directory. Completed lessons get a green checkmark; +10 XP per lesson.
- **Cards** (legacy, only on modules without curriculum yet) — Tinder-style swipe deck of fact cards. Each has a hook, body, and "why this matters today" footer.
- **Cases** — 5-7 panel "Instagram story" mode. One panel at a time, takeaway stamp at the end.
- **Quizzes** — Multi-choice questions with immediate feedback (always shows the explanation). Spaced-repetition: wrong answers come back in 6 hours, correct ones space out (24h → 72h → 1w → 2w → 1mo).

### The Concepts curriculum (AI module is the prototype)
The AI module ships with **6 chapters, 24 lessons, 358 content blocks** covering Foundations → Learning Revolution → Transformers → How LLMs Work → Production AI → The Frontier. ~3 hours of focused reading.

Each lesson is a typed sequence of `ContentBlock` entries — 16 block types in total: paragraph, heading, callout (info/fact/warning/whyToday), quote, list, timeline, comparison, tree, flow, mindmap, keyTerms, **stat**, **illustration** (inline SVG), **analogy**, **scenario**, **steps**. The schema is in `src/lib/types.ts`. Each chapter has its own accent colour and a custom hero SVG (defined in the curriculum JSON itself).

Adding a lesson = editing one JSON file. Brand/Product/RBI curricula can be added by creating `src/content/<module>/curriculum.json` matching the same shape — when present, a "Concepts" tab automatically appears for that module.

### Gamification
- Each card swipe: +1 XP
- Each correct quiz answer: +5 / +10 / +15 XP (by difficulty 1/2/3)
- Each completed case study: +15 XP (one-time)
- Daily streak: ticks once per day on app open. Gold flame icon.

### PWA features
- Installable to home screen (iPhone, Android, desktop)
- Service worker caches everything for offline use after first load
- Dark mode default (OLED-friendly palette)
- 192x192 and 512x512 maskable icons + 180x180 Apple touch icon

---

## File structure (with notes)

```
neogyaan/
├── package.json               ← deps. 'npm install' to set up.
├── next.config.js             ← Next.js config + SW headers
├── tailwind.config.ts         ← custom NeoGyaan colour palette
├── tsconfig.json              ← strict TypeScript
├── .eslintrc.json             ← lint rules (next/core-web-vitals)
├── postcss.config.js          ← required for Tailwind
├── generate_icons.py          ← run once to regenerate PWA icons
├── public/
│   ├── manifest.json          ← PWA manifest
│   ├── sw.js                  ← Service worker (offline-first)
│   ├── icon-192.png           ← Android & PWA install icon
│   ├── icon-512.png           ← Android & splash
│   └── apple-touch-icon.png   ← iOS home-screen icon
└── src/
    ├── app/
    │   ├── layout.tsx         ← root HTML, dark mode, SW registration
    │   ├── globals.css        ← Tailwind directives + minimal custom CSS
    │   ├── page.tsx           ← home screen
    │   ├── brand/page.tsx     ← Brand module (delegates to ModulePage)
    │   ├── product/page.tsx   ← Product module
    │   ├── ai/page.tsx        ← AI module (with Flows tab)
    │   └── rbi/page.tsx       ← RBI module (with Maps tab)
    ├── components/
    │   ├── Shell.tsx          ← shared header (back button + streak)
    │   ├── ModulePage.tsx     ← THE ONE GENERIC MODULE TEMPLATE — all 4 modules use it
    │   ├── ModuleCard.tsx     ← gradient tile on home screen
    │   ├── StreakBar.tsx      ← gold flame + day count + XP
    │   ├── DailyDrop.tsx      ← featured card on home
    │   ├── CurriculumViewer.tsx ← TOC → Chapter → Lesson navigation + floating map
    │   ├── LessonReader.tsx   ← renders a single lesson from typed ContentBlock array
    │   ├── SwipeDeck.tsx      ← Tinder-style swipe through fact cards (legacy mode)
    │   ├── QuizRunner.tsx     ← multi-choice quiz with feedback + spaced repetition
    │   ├── StoryViewer.tsx    ← Instagram-story 5-7 panel viewer
    │   ├── FlowDiagram.tsx    ← React Flow wrapper (embeddable in lessons)
    │   └── MindMapViewer.tsx  ← collapsible tree (embeddable in lessons)
    ├── lib/
    │   ├── types.ts           ← TypeScript types — SCHEMA SOURCE OF TRUTH
    │   ├── storage.ts         ← localStorage wrapper, streak, XP, spaced-rep
    │   ├── hooks.ts           ← React hooks: useUserState, useDailyStreak
    │   └── content.ts         ← REGISTRY — wires JSON files into typed exports
    └── content/
        ├── brand/{cards,quizzes,cases}.json
        ├── product/{cards,quizzes,cases}.json
        ├── ai/{cards,quizzes,cases,flows,curriculum}.json   ← curriculum is the new "textbook"
        └── rbi/{cards,quizzes,mindmaps}.json
```

---

## Running the project

### First time

```bash
cd neogyaan
npm install
npm run dev
```

Open http://localhost:3000.

### Production build

```bash
npm run build
npm run start
```

The build is fully static — every page prerenders. Serve `.next/` from any host.

### Linting / type-checking

```bash
npm run lint     # ESLint — must be 0 errors, 0 warnings
npm run build    # also runs `tsc --noEmit` — must succeed
```

**Rule for any future Claude:** before declaring a change "done," both must pass clean.

---

## How to add or edit content (the most common task)

### Adding a fact card

Open `src/content/<module>/cards.json` and append:

```json
{
  "id": "brand-something-new",
  "hook": "POSITIONING",
  "title": "A short attention-grabbing title",
  "body": "2-4 sentences of the actual fact / story. Keep it under 280 chars to fit one mobile screen.",
  "tag": "positioning",
  "whyToday": "Optional connection to current events — Srikar's brain rewards this loop.",
  "source": "Optional source attribution"
}
```

The schema is enforced by `src/lib/types.ts`. If you mistype a field, `npm run build` will fail with the exact line. Fields marked `?` in `types.ts` are optional.

### Adding a quiz question

`src/content/<module>/quizzes.json`:

```json
{
  "id": "qb-026",
  "q": "The question text?",
  "options": ["Option A", "Option B", "Option C", "Option D"],
  "correct": 2,
  "explain": "Why option C is correct, plus the bigger lesson — always shown after the user answers.",
  "tag": "positioning",
  "difficulty": 2
}
```

Difficulty 1/2/3 → 5/10/15 XP for correct answers.

### Adding a case study

`src/content/<module>/cases.json`:

```json
{
  "id": "case-something",
  "title": "Headline",
  "subtitle": "One-line subtitle",
  "hero": "🚗",
  "panels": [
    { "heading": "Panel 1", "body": "..." },
    { "heading": "Panel 2", "body": "...", "highlight": "Optional pull-quote" },
    { "heading": "Panel 3", "body": "...", "twist": true },
    ...
  ],
  "takeaway": "One-line lesson stamped at the end."
}
```

5-7 panels works best. Mark exactly one panel as `"twist": true` — it gets visual emphasis.

### Adding an AI flow diagram

`src/content/ai/flows.json`. The schema is more involved — see the existing entries for examples. Key fields: `nodes` (with `x`/`y` positions), `edges`, optional `steps` for play-through narration. Node `kind` controls colour: `trigger` (gold), `action` (purple), `ai` (green), `data` (gray), `output` (red), `user` (white).

### Adding a mind map (RBI)

`src/content/rbi/mindmaps.json`. Recursive `MindMapNode` structure: each node has `id`, `label`, optional `detail`, optional `children`. See `src/lib/types.ts` for the type.

### Adding a whole new module

1. Create `src/content/<id>/{cards.json,quizzes.json}` (and any optional content types).
2. Add the module to `MODULES` array in `src/lib/content.ts` and import its JSON.
3. Create `src/app/<id>/page.tsx`:
   ```tsx
   import ModulePage from '@/components/ModulePage';
   export default function Page() { return <ModulePage id="<id>" />; }
   ```
4. Update `ModuleId` type union in `src/lib/types.ts`.

---

## Deployment (free, takes 5 minutes)

### Option A: Vercel (recommended, 1 click)

1. Push the project to GitHub: `git init && git add . && git commit -m "init" && git push`
2. Go to https://vercel.com → Import Project → pick the repo. Vercel auto-detects Next.js.
3. Click Deploy. You get a URL like `neogyaan-xyz.vercel.app`.
4. Optional: connect a custom domain in Vercel project settings.

### Option B: Cloudflare Pages

Same flow but at https://pages.cloudflare.com. Build command: `npm run build`. Output dir: `.next`.

### Option C: Hostinger (or any static host) via static export

Add `output: 'export'` to `next.config.js`, then `npm run build` produces an `out/` folder. Upload that folder to any web host. (Note: dynamic features like service worker will still work, but check that all routes have `page.tsx` in their folders.)

---

## Installing the PWA on iPhone (Srikar's daily-use flow)

1. Open the deployed URL in Safari (must be Safari, not Chrome on iOS).
2. Tap the Share button (square with arrow up).
3. Scroll down and tap "Add to Home Screen."
4. Tap Add. The NeoGyaan icon now sits on the home screen.
5. Opening it launches full-screen, no browser bar — exactly like a native app.

---

## Troubleshooting (common issues a future Claude will hit)

### "Hydration mismatch" warnings in console
The user state is loaded from localStorage on the client only. All components that read state use the `hydrated` flag and render placeholder content during SSR. If you add a new component that touches `useUserState`, follow the same pattern: check `hydrated` before rendering personalised content.

### Service worker not updating
Bump the `CACHE` constant in `public/sw.js` (e.g. from `'neogyaan-v1'` to `'neogyaan-v2'`) to force a refresh on next visit.

### Module page shows "No cards yet"
You probably edited a JSON file and broke the array brackets. Run `npm run build` — TypeScript will tell you exactly which file.

### Dark mode not applying
The `<html className="dark">` is set in `src/app/layout.tsx`. Tailwind's `darkMode: 'class'` strategy keys off that. Don't remove it.

### React Flow attribution badge showing
Already hidden via `proOptions.hideAttribution` AND a CSS rule in `globals.css`. If it reappears after a dependency upgrade, check both.

---

## Stack

| Layer | Tool | Why |
|---|---|---|
| Framework | Next.js 14 (App Router) | SSR, static export, free Vercel hosting |
| UI | React 18 | Standard |
| Styling | Tailwind CSS 3 | Tree-shaken, mobile-first, no CSS files to maintain |
| Type system | TypeScript 5 (strict) | Catches schema errors before runtime |
| Animation | framer-motion | Swipe gestures and panel transitions |
| Diagrams | React Flow (`reactflow`) | Pannable/zoomable AI flow diagrams |
| Icons | lucide-react | Tree-shakeable SVG icons |
| Storage | Browser localStorage | Free, offline-first, no infra |

No backend. No database. No auth. No API keys. No paid services. Forever-free running cost.

---

## What this app deliberately does NOT have (and why)

- **No accounts / login** — single user, single device. Sync isn't needed for v1.
- **No paid AI calls** — all content is baked-in JSON. The "AI module" is *about* AI, not powered by it.
- **No images in cards** — just emoji + typography. Keeps bundle <300KB and removes a content-creation bottleneck.
- **No timed test mode** — a feature explicitly cut. Quiz pacing should be intrinsically motivated, not anxiety-driven.
- **No audio narration** — explored, dropped. Adds a TTS dependency and content workflow burden.
- **No social / sharing** — would compromise the privacy of localStorage-only architecture and isn't a Srikar priority.
- **No analytics / tracking** — nothing to send anywhere.

If a future request arrives to add any of the above, weigh it against the "free forever, runs offline, no infra" constraint that defines this app.

---

## How this app was built (meta context for handoff)

This entire codebase was bootstrapped in a single conversation with Claude Opus 4.7 (Max plan), in roughly 8 hours of focused output. The strategy: spend the high-tier "thinking budget" on architecture, type system, content design, and component logic — so that subsequent edits (which only need shallow context) can be done on Pro/free Claude with one-shot prompts.

The convention for handoff prompts to a future Claude:

> "Read README.md and src/lib/types.ts in full before doing anything. Then [task]."

That's enough context for any sensible incremental change. The README captures the *why*; the types capture the *what*.

---

## Credits

Built for Srikar by his uncle and a Claude with too much sincerity about other people's nephews. Iterate freely.
