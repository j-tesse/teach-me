---
name: generate-audio
description: Generate narration audio for a lesson with Gemini TTS (npm run tts -- <slug>), writing content/<slug>/generated/. Use when the script is final or narration text/voice/style changed and audio needs (re)generating.
---

# Generate narration audio

Costs money — run only when narration actually changed, and confirm with the user first.

1. Requires `config.local.json` at repo root with `geminiApiKey` (copy `config.example.json`). Never print or commit it.
2. Validate first: `npx tsx -e "import('./packages/tools/src/lessons.ts').then(m => m.loadLesson('<slug>'))"`.
3. Run `npm run tts -- <slug>`.
   - Only segments whose text/voice/style/model hash changed are regenerated; orphaned wavs are deleted.
   - Output: `content/<slug>/generated/<scene>/<segment>.wav` + `manifest.json` (measured durations).
   - `--force` regenerates everything — only if the user explicitly asks.
   - Changing the model (`DEFAULT_TTS_MODEL` in `packages/tools/src/tts/client.ts`) invalidates all audio.
4. Report the summary line (`N generated, N unchanged, N removed`). Spot-check a wav and the scene in `npm run dev:lesson -- <slug>`: animations re-time to measured durations, so recheck sync.
5. Commit `generated/` with the lesson (it's the TTS cache).
