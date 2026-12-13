import type { Lesson, NarrationSegment } from './types.js';

export interface ValidationIssue {
  /** Dotted path to the offending field, e.g. `scenes[1].narration[0].text`. */
  path: string;
  message: string;
}

const ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const blank = (s: string | undefined): boolean => s === undefined || s.trim() === '';

/** Returns all problems found in a lesson; an empty array means it is valid. */
export function validateLesson(lesson: Lesson): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const add = (path: string, message: string) => issues.push({ path, message });

  const checkId = (path: string, id: string) => {
    if (!ID_RE.test(id)) add(path, `"${id}" must be kebab-case (a-z, 0-9, -)`);
  };
  const checkText = (path: string, value: string) => {
    if (blank(value)) add(path, 'must not be empty');
  };

  checkId('slug', lesson.slug);
  checkText('title', lesson.title);
  checkText('description', lesson.description);
  if (lesson.narration?.voice !== undefined) checkText('narration.voice', lesson.narration.voice);
  if (lesson.narration?.style !== undefined) checkText('narration.style', lesson.narration.style);
  if (lesson.scenes.length === 0) add('scenes', 'lesson must have at least one scene');

  const sceneIds = new Set<string>();
  lesson.scenes.forEach((scene, i) => {
    const p = `scenes[${i}]`;
    checkId(`${p}.id`, scene.id);
    if (sceneIds.has(scene.id)) add(`${p}.id`, `duplicate scene id "${scene.id}"`);
    sceneIds.add(scene.id);
    checkText(`${p}.title`, scene.title);
    if (scene.checkpoint.prompt !== undefined) {
      checkText(`${p}.checkpoint.prompt`, scene.checkpoint.prompt);
    }

    const checkSegments = (key: string, segments: NarrationSegment[]) => {
      const segIds = new Set<string>();
      segments.forEach((seg, j) => {
        const sp = `${p}.${key}[${j}]`;
        checkId(`${sp}.id`, seg.id);
        if (segIds.has(seg.id)) add(`${sp}.id`, `duplicate segment id "${seg.id}" in scene`);
        segIds.add(seg.id);
        checkText(`${sp}.text`, seg.text);
      });
    };

    if (scene.kind === 'narrated') {
      if (scene.narration.length === 0) {
        add(`${p}.narration`, 'narrated scene must have at least one segment');
      }
      checkSegments('narration', scene.narration);
      checkText(`${p}.animation`, scene.animation);
    } else {
      checkText(`${p}.component`, scene.component);
      if (scene.intro) checkSegments('intro', scene.intro);
    }
  });

  return issues;
}

export class LessonValidationError extends Error {
  override name = 'LessonValidationError';
  constructor(readonly issues: ValidationIssue[]) {
    super(`Invalid lesson:\n${issues.map((i) => `  ${i.path}: ${i.message}`).join('\n')}`);
  }
}

/** Throws `LessonValidationError` if the lesson has any issues. */
export function assertValidLesson(lesson: Lesson): void {
  const issues = validateLesson(lesson);
  if (issues.length > 0) throw new LessonValidationError(issues);
}
