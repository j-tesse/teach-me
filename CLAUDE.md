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
- `packages/player` — shared React lesson player (Vite lib). Build: `npm run build -w @teach-me/player`.
- `packages/tools` — Node CLI tooling, run with `tsx`. Config: `loadConfig()` in `src/config.ts` reads `config.local.json` (copy from `config.example.json`).
- Root: `npm run typecheck`, `npm run lint` (eslint + prettier check), `npm run format`, `npm test` (vitest, `packages/*/src/**/*.test.ts(x)`).

## Rules

- No environment variables. Secrets/config live in a gitignored local config file (e.g. `config.local.json`); read it explicitly.
- Workflows (new lesson, script, TTS, animate, build) are Claude Code skills in `.claude/skills/`. Use/extend them rather than ad-hoc steps.
- Shared player/components live outside `content/`; lessons only hold lesson-specific code and assets.
- Don't regenerate TTS audio unless its narration text changed (costs money).
- Keep this file small and accurate; update it when structure changes.
