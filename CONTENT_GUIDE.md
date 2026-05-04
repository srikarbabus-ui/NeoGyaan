# Content editing — one-page reference

Everything you can edit is JSON. The TypeScript compiler enforces the schema, so a typo in a JSON file will fail `npm run build` with an exact line number — you cannot accidentally ship malformed content.

## Where things live

| You want to edit | File |
|---|---|
| Brand fact cards (swipe deck) | `src/content/brand/cards.json` |
| Brand quizzes | `src/content/brand/quizzes.json` |
| Brand case studies (story-mode) | `src/content/brand/cases.json` |
| Product fact cards | `src/content/product/cards.json` |
| Product quizzes | `src/content/product/quizzes.json` |
| Product case studies | `src/content/product/cases.json` |
| AI fact cards | `src/content/ai/cards.json` |
| AI quizzes | `src/content/ai/quizzes.json` |
| AI case studies | `src/content/ai/cases.json` |
| AI flow diagrams (React Flow) | `src/content/ai/flows.json` |
| RBI fact cards | `src/content/rbi/cards.json` |
| RBI quizzes | `src/content/rbi/quizzes.json` |
| RBI mind maps | `src/content/rbi/mindmaps.json` |
| Module names / colors / order | `src/lib/content.ts` (the `MODULES` array) |

## Schemas at a glance

Full TypeScript types in `src/lib/types.ts`. Quick reference:

### FactCard
```json
{
  "id": "unique-id",
  "hook": "OPTIONAL UPPERCASE TAG",
  "title": "Short headline (under ~70 chars)",
  "body": "2-4 sentences (under ~280 chars)",
  "tag": "optional sub-topic",
  "whyToday": "optional 'why this matters today' connector",
  "source": "optional attribution"
}
```

### QuizQuestion
```json
{
  "id": "unique-id",
  "q": "Question text?",
  "options": ["A", "B", "C", "D"],
  "correct": 1,
  "explain": "Why the right answer is right (always shown)",
  "tag": "optional sub-topic",
  "difficulty": 2
}
```
`difficulty` 1/2/3 → 5/10/15 XP.

### CaseStudy
```json
{
  "id": "unique-id",
  "title": "Headline",
  "subtitle": "One-line subtitle",
  "hero": "🚗",
  "panels": [
    { "heading": "Panel 1", "body": "..." },
    { "heading": "Panel with stat", "body": "...", "highlight": "60% market share regained" },
    { "heading": "The reveal", "body": "...", "twist": true }
  ],
  "takeaway": "One-line lesson"
}
```
5-7 panels typically. Mark exactly one as `"twist": true`.

### MindMap (RBI module)
```json
{
  "id": "unique-id",
  "title": "Topic title",
  "root": {
    "id": "node-id",
    "label": "Top-level node",
    "detail": "Optional subtext",
    "children": [
      { "id": "...", "label": "...", "children": [...] }
    ]
  }
}
```

### FlowDefinition (AI module)
Most involved. Look at existing entries in `src/content/ai/flows.json` for full examples.

```json
{
  "id": "...",
  "title": "...",
  "description": "...",
  "nodes": [
    { "id": "n1", "label": "...", "sub": "subtext", "kind": "ai", "x": 0, "y": 100 }
  ],
  "edges": [
    { "id": "e1", "source": "n1", "target": "n2", "label": "optional", "dashed": false }
  ],
  "steps": [
    { "highlight": ["n1"], "text": "Narration for this step." }
  ]
}
```
Node `kind` controls colour: `trigger` (gold), `action` (purple), `ai` (green), `data` (gray), `output` (red), `user` (white).

Layout in pixels: 200px-wide nodes, space them ~280px horizontally and ~120px vertically. The diagram auto-fits on render.

## After editing

```bash
npm run build
```

If it succeeds, your JSON is valid. If it fails, the error message points at the exact file and line.
