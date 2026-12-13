import { describe, expect, it } from 'vitest';
import example from '../../../content/example/lesson.js';
import type { InteractiveScene, Lesson, NarratedScene, Scene } from './types.js';
import { LessonValidationError, assertValidLesson, validateLesson } from './validate.js';

const narrated = (o: Partial<NarratedScene> = {}): NarratedScene => ({
  id: 'one',
  title: 'One',
  kind: 'narrated',
  animation: 'One',
  narration: [
    { id: 'a', text: 'First.' },
    { id: 'b', text: 'Second.' },
  ],
  checkpoint: { prompt: 'Ready?' },
  ...o,
});

const interactive = (o: Partial<InteractiveScene> = {}): InteractiveScene => ({
  id: 'two',
  title: 'Two',
  kind: 'interactive',
  component: 'Two',
  checkpoint: {},
  ...o,
});

const lesson = (
  scenes: Scene[] = [narrated(), interactive()],
  o: Partial<Lesson> = {},
): Lesson => ({
  slug: 'demo',
  title: 'Demo',
  description: 'A demo lesson.',
  scenes,
  ...o,
});

const paths = (l: Lesson) => validateLesson(l).map((i) => i.path);

describe('validateLesson', () => {
  it('accepts a valid lesson', () => {
    expect(validateLesson(lesson())).toEqual([]);
  });

  it('accepts the example lesson', () => {
    expect(validateLesson(example)).toEqual([]);
  });

  it('rejects a non-kebab slug and empty metadata', () => {
    const l = lesson(undefined, { slug: 'My Lesson', title: ' ', description: '' });
    expect(paths(l)).toEqual(['slug', 'title', 'description']);
  });

  it('requires at least one scene', () => {
    expect(paths(lesson([]))).toEqual(['scenes']);
  });

  it('rejects duplicate scene ids', () => {
    const l = lesson([narrated(), interactive({ id: 'one' })]);
    expect(validateLesson(l)).toEqual([
      { path: 'scenes[1].id', message: 'duplicate scene id "one"' },
    ]);
  });

  it('rejects duplicate segment ids within a scene but allows reuse across scenes', () => {
    const dup = [
      { id: 'a', text: 'x' },
      { id: 'a', text: 'y' },
    ];
    const l = lesson([
      narrated({ narration: dup }),
      interactive({ intro: [{ id: 'a', text: 'z' }] }),
    ]);
    expect(paths(l)).toEqual(['scenes[0].narration[1].id']);
  });

  it('rejects empty narration and empty segment text', () => {
    expect(paths(lesson([narrated({ narration: [] })]))).toEqual(['scenes[0].narration']);
    expect(paths(lesson([narrated({ narration: [{ id: 'a', text: '  ' }] })]))).toEqual([
      'scenes[0].narration[0].text',
    ]);
    expect(paths(lesson([interactive({ intro: [{ id: 'a', text: '' }] })]))).toEqual([
      'scenes[0].intro[0].text',
    ]);
  });

  it('rejects missing component refs and blank checkpoint prompts', () => {
    const l = lesson([
      narrated({ animation: '', checkpoint: { prompt: '' } }),
      interactive({ component: '' }),
    ]);
    expect(paths(l)).toEqual([
      'scenes[0].checkpoint.prompt',
      'scenes[0].animation',
      'scenes[1].component',
    ]);
  });

  it('accepts optional narration settings but rejects blank ones', () => {
    expect(paths(lesson(undefined, { narration: { voice: 'Kore', style: 'Calm.' } }))).toEqual([]);
    expect(paths(lesson(undefined, { narration: { voice: ' ', style: '' } }))).toEqual([
      'narration.voice',
      'narration.style',
    ]);
  });
});

describe('assertValidLesson', () => {
  it('throws with all issues listed', () => {
    const l = lesson([], { slug: 'Bad' });
    expect(() => assertValidLesson(l)).toThrow(LessonValidationError);
    expect(() => assertValidLesson(l)).toThrow(/slug: .*\n.*scenes: /);
  });
});
