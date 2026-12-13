/**
 * Narration audio manifest, written by `npm run tts` to
 * `content/<slug>/generated/manifest.json` and read by the player.
 */

/** Generated narration audio for one segment. */
export interface SegmentAudio {
  /** URL of the audio file. In `manifest.json` it is relative to the manifest file. */
  src: string;
  /** Length in seconds. */
  duration: number;
  /** Cache key of the inputs (text, voice, style, model) that produced the audio. */
  hash?: string;
}

/**
 * Narration audio + timing for a lesson, keyed by scene id then segment id.
 * Segments missing here fall back to an estimated duration (no audio).
 */
export interface NarrationManifest {
  scenes: Record<string, Record<string, SegmentAudio>>;
}
