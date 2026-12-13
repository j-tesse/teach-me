---
name: new-lesson
description: Start a new lesson — gather topic, audience and learning goals, then create content/<slug>/outline.md (goals, scenes, checkpoints, narrated vs interactive). Use when the user wants to create/plan/outline a new lesson, or before write-script when no outline exists.
---

# New lesson → outline

1. Ask (one message, skip what the user already gave): topic, audience + prior knowledge, 2–5 learning goals ("learner can …"), target length (default ~5–10 min), voice/tone preference.
2. Pick a slug: kebab-case (`^[a-z0-9]+(-[a-z0-9]+)*$`), short. Must not already exist in `content/`.
3. Create `content/<slug>/outline.md` from [outline-template.md](outline-template.md). Plan:
   - 4–8 scenes, each serving ≥1 goal; one idea per scene.
   - Per scene: `narrated` (concept shown step by step, timing matters) or `interactive` (learner builds intuition by manipulating parameters, predicting, or exploring a space). State why.
   - Each scene ends in a checkpoint; prefer a reflection/prediction prompt that tests the scene's goal.
   - Sketch visuals per scene (what's on screen, what moves) — this drives animate-scene.
4. Don't create `lesson.ts`/`components.tsx` yet (write-script does). `content/<slug>/` holds only `outline.md` at this stage, so it won't appear in `build:all` (that lists folders with a `lesson.ts`).
5. Show the outline summary and ask the user to review before scripting.
