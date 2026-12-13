import type { NarrationManifest, NarrationSegment, Scene } from '@teach-me/lesson';

export type { NarrationManifest, SegmentAudio } from '@teach-me/lesson';

/** A segment placed on its scene's timeline (seconds from scene start). */
export interface SegmentTiming {
  id: string;
  text: string;
  start: number;
  duration: number;
  src?: string;
}

/** Roughly a calm narration pace: ~2.6 words/s plus a short pause. */
export function estimateDuration(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, words / 2.6 + 0.4);
}

export function sceneSegments(scene: Scene): NarrationSegment[] {
  return scene.kind === 'narrated' ? scene.narration : (scene.intro ?? []);
}

/** Lays out a scene's narration segments back to back. */
export function sceneTimings(scene: Scene, manifest?: NarrationManifest): SegmentTiming[] {
  const audio = manifest?.scenes[scene.id];
  let start = 0;
  return sceneSegments(scene).map((seg) => {
    const a = audio?.[seg.id];
    const timing: SegmentTiming = {
      id: seg.id,
      text: seg.text,
      start,
      duration: a ? a.duration : estimateDuration(seg.text),
    };
    if (a) timing.src = a.src;
    start += timing.duration;
    return timing;
  });
}

export function totalDuration(timings: readonly SegmentTiming[]): number {
  const last = timings.at(-1);
  return last ? last.start + last.duration : 0;
}

/** Index of the segment playing at `time`; -1 when there are no segments. */
export function segmentIndexAt(timings: readonly SegmentTiming[], time: number): number {
  if (timings.length === 0) return -1;
  for (let i = timings.length - 1; i >= 0; i--) {
    const t = timings[i];
    if (t && time >= t.start) return i;
  }
  return 0;
}

/** Seconds before the next segment's label that a reduced-motion seek lands on. */
const SNAP_EPSILON = 1e-3;

/**
 * Time to seek scene timelines to for narration time `time`. Normally `time`; with reduced
 * motion, the end of the current segment (just before the next label, or the scene end), so
 * each segment's tweens jump straight to their end state instead of animating.
 */
export function timelineTime(
  timings: readonly SegmentTiming[],
  time: number,
  reducedMotion: boolean,
): number {
  if (!reducedMotion || timings.length === 0) return time;
  const i = segmentIndexAt(timings, time);
  const next = timings[i + 1];
  const end = next ? next.start - SNAP_EPSILON : totalDuration(timings);
  return Math.max(time, end);
}
