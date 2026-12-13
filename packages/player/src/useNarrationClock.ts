import { useEffect, useEffectEvent, useRef } from 'react';
import { segmentIndexAt, type SegmentTiming } from './timing.js';

interface ClockOptions {
  playing: boolean;
  /** Changes on every discontinuity (seek, replay, scene change). */
  epoch: number;
  time: number;
  timings: readonly SegmentTiming[];
  onTick: (time: number) => void;
}

/**
 * Advances narration time while playing. Segments with audio are clocked by
 * their <audio> element; segments without (or whose audio fails) by rAF.
 */
export function useNarrationClock({ playing, epoch, time, timings, onTick }: ClockOptions) {
  const audioCache = useRef(new Map<string, HTMLAudioElement>());
  const startTime = useEffectEvent(() => time);
  const tick = useEffectEvent(onTick);

  useEffect(() => {
    if (!playing) return;
    const cache = audioCache.current;
    let t = startTime();
    let last = performance.now();
    let raf = 0;
    let audio: HTMLAudioElement | null = null;
    let audioIndex = -1;
    let audioFailed = false;

    const getAudio = (src: string) => {
      let a = cache.get(src);
      if (!a) {
        a = new Audio(src);
        a.preload = 'auto';
        cache.set(src, a);
      }
      return a;
    };

    const frame = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      const i = segmentIndexAt(timings, t);
      const seg = timings[i];

      if (seg?.src) {
        if (audioIndex !== i) {
          audio?.pause();
          audio = getAudio(seg.src);
          audioIndex = i;
          audioFailed = false;
          audio.currentTime = Math.max(0, t - seg.start);
          audio.play().catch(() => {
            audioFailed = true;
          });
          const next = timings[i + 1]?.src;
          if (next) getAudio(next);
        }
        const end = seg.start + seg.duration;
        if (audioFailed || !audio) t += dt;
        else if (audio.ended) t = end;
        else t = Math.max(t, seg.start + audio.currentTime);
        // Never let audio drift past its segment.
        if (t >= end) t = end + 1e-6;
      } else {
        if (audio) {
          audio.pause();
          audio = null;
          audioIndex = -1;
        }
        t += dt;
      }

      tick(t);
      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      audio?.pause();
    };
  }, [playing, epoch, timings]);
}
