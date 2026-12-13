import { describe, expect, it } from 'vitest';
import { defineLesson } from '@teach-me/lesson';
import { initialPlayerState, playerReducer, type PlayerAction, type PlayerState } from './state.js';
import {
  estimateDuration,
  sceneTimings,
  segmentIndexAt,
  timelineTime,
  totalDuration,
} from './timing.js';

const run = (state: PlayerState, ...actions: PlayerAction[]) =>
  actions.reduce(playerReducer, state);

describe('playerReducer', () => {
  const start = initialPlayerState([4, 0, 6]);

  it('starts paused on the first scene', () => {
    expect(start).toMatchObject({ sceneIndex: 0, status: 'paused', time: 0, finished: false });
  });

  it('plays, ticks and stops at the checkpoint', () => {
    const s = run(start, { type: 'play' }, { type: 'tick', time: 1.5 });
    expect(s).toMatchObject({ status: 'playing', time: 1.5 });
    expect(run(s, { type: 'tick', time: 4.2 })).toMatchObject({ status: 'checkpoint', time: 4 });
  });

  it('ignores ticks while paused', () => {
    expect(run(start, { type: 'tick', time: 2 }).time).toBe(0);
  });

  it('toggles play/pause but not at a checkpoint', () => {
    const playing = run(start, { type: 'togglePlay' });
    expect(playing.status).toBe('playing');
    expect(run(playing, { type: 'togglePlay' }).status).toBe('paused');
    const cp = run(playing, { type: 'tick', time: 10 });
    expect(run(cp, { type: 'togglePlay' })).toBe(cp);
  });

  it('continue marks completion; a scene without narration lands on its checkpoint', () => {
    const s = run(start, { type: 'play' }, { type: 'tick', time: 9 }, { type: 'continue' });
    expect(s).toMatchObject({
      sceneIndex: 1,
      status: 'checkpoint',
      completed: [true, false, false],
    });
    const s2 = run(s, { type: 'continue' });
    expect(s2).toMatchObject({ sceneIndex: 2, status: 'playing', completed: [true, true, false] });
  });

  it('finishes after the last checkpoint', () => {
    const s = run(
      start,
      { type: 'goto', index: 2 },
      { type: 'tick', time: 6 },
      { type: 'continue' },
    );
    expect(s).toMatchObject({ sceneIndex: 2, finished: true, completed: [false, false, true] });
  });

  it('continue does nothing before the checkpoint', () => {
    expect(run(start, { type: 'continue' })).toBe(start);
  });

  it('navigates and clamps, bumping epoch', () => {
    const s = run(start, { type: 'next' });
    expect(s.sceneIndex).toBe(1);
    expect(s.epoch).toBeGreaterThan(start.epoch);
    expect(run(s, { type: 'next' }, { type: 'next' }).sceneIndex).toBe(2);
    expect(run(start, { type: 'prev' }).sceneIndex).toBe(0);
    expect(run(start, { type: 'goto', index: 99 }).sceneIndex).toBe(2);
  });

  it('replay restarts the scene', () => {
    const s = run(start, { type: 'play' }, { type: 'tick', time: 4 }, { type: 'replay' });
    expect(s).toMatchObject({ sceneIndex: 0, status: 'playing', time: 0 });
  });

  it('seek clamps and leaves the checkpoint when seeking back', () => {
    const cp = run(start, { type: 'play' }, { type: 'tick', time: 4 });
    const back = run(cp, { type: 'seek', time: 1 });
    expect(back).toMatchObject({ status: 'paused', time: 1 });
    expect(run(back, { type: 'seek', time: 100 })).toMatchObject({ status: 'checkpoint', time: 4 });
    expect(run(start, { type: 'seek', time: -3 }).time).toBe(0);
  });
});

describe('timing', () => {
  const lesson = defineLesson({
    slug: 't',
    title: 'T',
    description: 'D',
    scenes: [
      {
        id: 's',
        title: 'S',
        kind: 'narrated',
        animation: 'A',
        narration: [
          { id: 'a', text: 'one two three' },
          { id: 'b', text: 'four five' },
        ],
        checkpoint: {},
      },
    ],
  });
  const [scene] = lesson.scenes;
  if (!scene) throw new Error('no scene');

  it('estimates durations without a manifest', () => {
    const t = sceneTimings(scene);
    expect(t[0]).toMatchObject({ id: 'a', start: 0, duration: estimateDuration('one two three') });
    expect(t[1]?.start).toBe(t[0]?.duration);
    expect(t[0]?.src).toBeUndefined();
  });

  it('uses manifest audio and durations when present', () => {
    const t = sceneTimings(scene, { scenes: { s: { a: { src: 'a.mp3', duration: 2 } } } });
    expect(t[0]).toMatchObject({ src: 'a.mp3', duration: 2 });
    expect(t[1]?.start).toBe(2);
    expect(totalDuration(t)).toBe(2 + estimateDuration('four five'));
  });

  it('finds the segment at a time', () => {
    const t = sceneTimings(scene, {
      scenes: { s: { a: { src: 'a', duration: 2 }, b: { src: 'b', duration: 3 } } },
    });
    expect(segmentIndexAt(t, 0)).toBe(0);
    expect(segmentIndexAt(t, 1.99)).toBe(0);
    expect(segmentIndexAt(t, 2)).toBe(1);
    expect(segmentIndexAt(t, 99)).toBe(1);
    expect(segmentIndexAt([], 1)).toBe(-1);
  });

  it('snaps timelines to segment ends with reduced motion', () => {
    const t = sceneTimings(scene, {
      scenes: { s: { a: { src: 'a', duration: 2 }, b: { src: 'b', duration: 3 } } },
    });
    expect(timelineTime(t, 1, false)).toBe(1);
    expect(timelineTime(t, 0, true)).toBeCloseTo(2, 2);
    expect(timelineTime(t, 0, true)).toBeLessThan(2);
    expect(timelineTime(t, 2, true)).toBe(5);
    expect(timelineTime(t, 9, true)).toBe(9);
    expect(timelineTime([], 1, true)).toBe(1);
  });
});
