import { createContext, useContext, useEffectEvent, useLayoutEffect, useRef } from 'react';
import type { Context, RefObject } from 'react';
import { gsap } from 'gsap';
import type { Scene } from '@teach-me/lesson';
import type { SegmentTiming } from './timing.js';
import { useReducedMotion } from './useReducedMotion.js';

/** Stable per-scene data (does not change while the scene plays). */
export interface SceneContextValue {
  scene: Scene;
  segments: readonly SegmentTiming[];
  duration: number;
  /** Registers a paused timeline the player seeks to the narration time. Returns an unregister fn. */
  registerTimeline: (tl: gsap.core.Timeline) => () => void;
}

/** Live narration position (changes every frame while playing). */
export interface NarrationState {
  time: number;
  duration: number;
  playing: boolean;
  /** Current segment, or null when the scene has no narration. */
  segmentId: string | null;
  segmentIndex: number;
  /** 0..1 within the current segment. */
  segmentProgress: number;
}

export interface TimelineBuildOptions {
  /** User prefers reduced motion: prefer fades / instant sets over movement. */
  reducedMotion: boolean;
}

export const SceneContext = createContext<SceneContextValue | null>(null);
export const NarrationContext = createContext<NarrationState | null>(null);

function useRequired<T>(ctx: Context<T | null>, name: string): T {
  const v = useContext(ctx);
  if (v === null) throw new Error(`${name} must be used inside a LessonPlayer scene`);
  return v;
}

/** Static scene info: the scene and its segment timings. */
export function useScene(): SceneContextValue {
  return useRequired(SceneContext, 'useScene');
}

/** Live narration position. Re-renders the caller every frame while playing. */
export function useNarration(): NarrationState {
  return useRequired(NarrationContext, 'useNarration');
}

/**
 * Builds a GSAP timeline synced to narration. The timeline is paused and the
 * player seeks it to the narration time, so it follows play/pause/seek/replay.
 * Each segment id is a label at the segment's start, so position tweens with it:
 * `tl.to('.dot', { x: 100, duration: 1 }, 'circle')`.
 *
 * With reduced motion the player snaps the timeline to the end of the current segment
 * (tweens jump to their end state); `reducedMotion` lets `build` simplify further, and the
 * timeline is rebuilt when the preference changes.
 *
 * Returns a ref to attach to the root element; selector strings are scoped to it.
 */
export function useSceneTimeline<T extends Element>(
  build: (
    tl: gsap.core.Timeline,
    segments: readonly SegmentTiming[],
    options: TimelineBuildOptions,
  ) => void,
): RefObject<T | null> {
  const scope = useRef<T>(null);
  const { segments, duration, registerTimeline } = useScene();
  const reducedMotion = useReducedMotion();
  const onBuild = useEffectEvent(build);

  useLayoutEffect(() => {
    let unregister = () => {};
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true });
      for (const s of segments) tl.addLabel(s.id, s.start);
      onBuild(tl, segments, { reducedMotion });
      // Pad so the timeline spans the whole narration.
      if (tl.duration() < duration) tl.set({}, {}, duration);
      unregister = registerTimeline(tl);
    }, scope.current ?? undefined);
    return () => {
      unregister();
      ctx.revert();
    };
  }, [segments, duration, registerTimeline, reducedMotion]);

  return scope;
}
