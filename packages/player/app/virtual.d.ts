/** Provided by the lesson Vite plugin in `packages/tools/src/site/plugin.ts`. */
declare module 'virtual:teach-me/lesson' {
  import type { Lesson, NarrationManifest } from '@teach-me/lesson';
  import type { ComponentRegistry } from '@teach-me/player';

  export const lesson: Lesson;
  export const components: ComponentRegistry;
  /** Narration manifest with `src`s rewritten to bundled asset URLs; absent without TTS output. */
  export const manifest: NarrationManifest | undefined;
}
