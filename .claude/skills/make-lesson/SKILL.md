---
name: make-lesson
description: End-to-end lesson authoring — outline, script, animations, narration audio, build — with user review between stages. Use when the user asks to make/create a complete lesson on a topic, or to resume one mid-way.
---

# Make a lesson (orchestrator)

Run the stages in order; **stop for user review after each** (show a short summary + what's next). If resuming, detect the stage from what exists in `content/<slug>/`.

1. **Outline** — `new-lesson` → `outline.md`. Review: goals, scene list, narrated vs interactive.
2. **Script** — `write-script` → `lesson.ts` (+ placeholder `components.tsx`), validated. Review: narration wording, checkpoints. Wording changes are cheap now, costly after TTS.
3. **Animate** — `animate-scene` per scene, in order; preview with `npm run dev:lesson -- <slug>` (estimated timings). Review per scene or in small batches.
4. **Audio** — `generate-audio` (ask before spending). Recheck sync in dev with real durations; fix animations if needed.
5. **Build** — `build-lesson`; verify output. Offer to commit (lesson files + `generated/`; never `dist/`, `site/`, `config.local.json`).

Scope changes during a later stage: update `outline.md` / `lesson.ts` first, then continue.
