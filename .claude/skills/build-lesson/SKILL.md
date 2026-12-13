---
name: build-lesson
description: Validate and build a lesson (npm run build:lesson -- <slug>) or the whole site (npm run build:all) as a static site, and verify the output. Use when building, previewing a production build, or preparing to publish.
---

# Build

1. Checks: `npm run typecheck && npm run lint && npm test`.
2. One lesson: `npm run build:lesson -- <slug>` → `content/<slug>/dist/` (gitignored). Validates the lesson; fails if a referenced component export is missing. A "missing audio … using estimated timing" warning means TTS wasn't run or a wav is missing (see generate-audio).
3. All lessons: `npm run build:all` → `site/` (gitignored): one folder per lesson with a `lesson.ts`, plus `index.html` and `.nojekyll` (GitHub Pages-ready).
4. Verify:
   - `dist/` has `index.html`, JS/CSS under `assets/`, and one audio asset per manifest segment.
   - Serve statically: `npx vite preview --outDir content/<slug>/dist`, or `npx vite preview --outDir site` and open `/<slug>/` (checks relative URLs from a subpath). Click through every scene: audio plays, animation syncs, checkpoints appear.
