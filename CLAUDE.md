# teach-me

Repo for producing self-paced, interactive educational content as static websites.

## Model

- One lesson per folder: `content/<slug>/`. Holds source, intermediate files, and build output for that lesson only.
- Lesson = ordered scenes. Each scene: narration audio + synced SVG animation, ending in a checkpoint (learner continues when ready).
- Scenes may instead be explorable interactive visualizations where that teaches better than playback.
- Learner controls pace: play/pause, replay scene, jump between checkpoints.

## Stack

- TypeScript everywhere (strict). Node.js for tooling, React for UI.
- GSAP for SVG animation; timelines keyed to narration timing.
- Google Gemini TTS for narration audio.
- Output: fully static site (no server at runtime).
- UI: modern, clean, responsive, accessible.

## Layout & commands

- npm workspaces. Strict TS base: `tsconfig.base.json`.
- `packages/player` — shared React lesson player (Vite lib). `<LessonPlayer lesson components manifest?>`; consumers import `@teach-me/player/style.css`. Build: `npm run build -w @teach-me/player`. `app/` = the static-site entry for any lesson (imports `virtual:teach-me/lesson`, provided by `packages/tools/src/site/plugin.ts`).
  - State is a pure reducer (`src/state.ts`); timings in `src/timing.ts` (`NarrationManifest`: sceneId → segmentId → `{src, duration}`; missing → duration estimated from text, silent).
  - Scene components take no props; use hooks `useSceneTimeline` (paused GSAP timeline, labels = segment ids, player seeks it to narration time), `useNarration` (current segment/progress), `useScene`, `useReducedMotion`. With reduced motion the player seeks timelines to the current segment's end (`timelineTime`); the build fn also gets `{ reducedMotion }`.
- `content/<slug>/components.tsx` — the lesson's scene components (named exports). `content/` resolves `@teach-me/player` to its source via tsconfig `paths`.
- `packages/lesson` — lesson format: types, `defineLesson`, `validateLesson`/`assertValidLesson`. Pure data, no React (TS source, no build).
- `content/<slug>/lesson.ts` — `export default defineLesson({...})`. Scenes are `narrated` (segments with ids = animation cues/audio keys, `animation` component name) or `interactive` (`component` name, optional `intro` narration); each has a `checkpoint`. Component refs are export names in `components.tsx`.
- `content/<slug>/generated/` — TTS output: `<scene>/<segment>.wav` + `manifest.json` (`NarrationManifest` from `@teach-me/lesson`; `src` relative to the manifest, `duration` measured, `hash` cache key). Committed (so TTS isn't rerun). `content/<slug>/dist/` — build output (gitignored).
- `npm run tts -- <slug> [--force]` — Gemini TTS (`packages/tools/src/tts/`, model in `client.ts`). Only regenerates segments whose text/voice/style/model hash changed; deletes orphaned audio. Voice/style: optional lesson `narration: { voice, style }` (default voice `Kore`).
- `npm run validate -- [slug]` — validate lesson.ts + check components.tsx exports every referenced component (all lessons if no slug); also run by builds.
- `npm run dev:lesson -- <slug>` — serve a lesson with HMR. `npm run build:lesson -- <slug>` — validate + build static site to `content/<slug>/dist/` (relative base, audio emitted as assets; optional `content/<slug>/public/` copied as-is). `npm run build:all` — all lessons + index page into `site/` (gitignored, GitHub Pages-ready). Vite programmatic API in `packages/tools/src/site/`.
- `content/tsconfig.json` typechecks all lessons (part of root `typecheck`).
- `packages/tools` — Node CLI tooling, run with `tsx`. Config: `loadConfig()` in `src/config.ts` reads `config.local.json` (copy from `config.example.json`).
- Root: `npm run typecheck`, `npm run lint` (eslint + prettier check), `npm run format`, `npm test` (vitest, `packages/*/src/**/*.test.ts(x)`).

## Rules

- No environment variables. Secrets/config live in a gitignored local config file (e.g. `config.local.json`); read it explicitly.
- Workflows are Claude Code skills in `.claude/skills/`: `make-lesson` (orchestrator) → `new-lesson` (outline.md) → `write-script` (lesson.ts) → `animate-scene` → `generate-audio` → `build-lesson`. Use/extend them rather than ad-hoc steps.
- Shared player/components live outside `content/`; lessons only hold lesson-specific code and assets.
- Don't regenerate TTS audio unless its narration text changed (costs money).
- Keep this file small and accurate; update it when structure changes.
