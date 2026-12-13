---
name: write-script
description: Turn content/<slug>/outline.md into content/<slug>/lesson.ts — scenes, spoken narration segments (ids = animation cues/audio keys), checkpoints — and validate it. Use when writing or revising a lesson's script/narration.
---

# Outline → `lesson.ts`

Format: `packages/lesson/src/types.ts`. Example: `content/example/lesson.ts`.

1. Read `content/<slug>/outline.md`.
2. Write `content/<slug>/lesson.ts` as `export default defineLesson({...})` (import from `@teach-me/lesson`):
   - `slug` = folder name; `title`, `description`; optional `narration: { voice, style }` (default voice `Kore`).
   - Narrated scene: `{ id, title, kind: 'narrated', animation: '<ExportName>', narration: [...], checkpoint: { prompt? } }`.
   - Interactive scene: `{ id, title, kind: 'interactive', component: '<ExportName>', intro?: [...], checkpoint }`.
   - Ids (lesson, scene, segment) kebab-case; segment ids unique within a scene. Component names PascalCase, matching exports in `components.tsx`.
3. Narration style:
   - Written for the ear: short sentences, contractions, no symbols/abbreviations/markdown, spell out math ("x squared"), numbers as words where ambiguous.
   - One segment per visual beat, ~1–3 sentences (≈3–10 s). Segment id names the cue (`draw-axis`, `show-slope`), since animations hang tweens on it.
   - Refer to what's on screen ("watch the red line"); intro narration of interactive scenes tells the learner what to try.
   - Checkpoint prompts: a question or prediction, not a summary.
4. If `content/<slug>/components.tsx` doesn't exist, create it with a placeholder export per referenced name (e.g. `export function Foo() { return <svg viewBox="0 0 320 180" role="img" aria-label="TODO" />; }`) so typecheck and dev work.
5. Validate:
   ```sh
   npx tsx -e "import('./packages/tools/src/lessons.ts').then(m => m.loadLesson('<slug>'))"
   npm run typecheck
   ```
6. Editing an existing script: changing a segment's text (or voice/style) re-bills TTS for it — note which segments changed for the user. Renaming a segment/scene id orphans its audio.
7. Ask the user to review the script (ideally read it aloud) before animating/generating audio.
