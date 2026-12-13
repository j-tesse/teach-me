/**
 * Lesson source format. A lesson is authored as `content/<slug>/lesson.ts` with a
 * typed default export (use `defineLesson`). This file is pure data — no React,
 * no audio — so both Node tooling and the player can import it.
 *
 * Component references are export names resolved by the player against the
 * lesson's own component module (e.g. `content/<slug>/scenes.tsx`).
 */

/** Kebab-case identifier, e.g. `intro`, `scene-2`. */
export type Id = string;

export interface LessonMeta {
  /** Must match the folder name `content/<slug>/`. */
  slug: Id;
  title: string;
  description: string;
  /** TTS voice settings for the whole lesson; tooling applies defaults when omitted. */
  narration?: NarrationSettings;
}

export interface NarrationSettings {
  /** Gemini prebuilt voice name, e.g. `Kore`, `Puck`, `Charon`. */
  voice?: string;
  /** Natural-language delivery instructions, e.g. `Read in a warm, unhurried tone`. */
  style?: string;
}

/** One unit of narration. Its id is the cue animations sync to and the key for its audio file. */
export interface NarrationSegment {
  id: Id;
  text: string;
}

/** Shown when a scene ends; the learner continues when ready. */
export interface Checkpoint {
  /** Optional reflection prompt or question. */
  prompt?: string;
}

interface SceneBase {
  id: Id;
  title: string;
  checkpoint: Checkpoint;
}

/** Narration audio played back with a synced SVG animation. */
export interface NarratedScene extends SceneBase {
  kind: 'narrated';
  narration: NarrationSegment[];
  /** Animation component; receives segment timings to build its timeline. */
  animation: string;
}

/** Explorable visualization the learner drives, with optional intro narration. */
export interface InteractiveScene extends SceneBase {
  kind: 'interactive';
  component: string;
  intro?: NarrationSegment[];
}

export type Scene = NarratedScene | InteractiveScene;

export interface Lesson extends LessonMeta {
  scenes: Scene[];
}

/** Identity helper giving `lesson.ts` files type checking and inference. */
export function defineLesson(lesson: Lesson): Lesson {
  return lesson;
}
