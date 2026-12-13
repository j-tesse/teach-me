export { defineLesson } from './types.js';
export type {
  Checkpoint,
  Id,
  InteractiveScene,
  Lesson,
  LessonMeta,
  NarratedScene,
  NarrationSegment,
  Scene,
} from './types.js';
export { LessonValidationError, assertValidLesson, validateLesson } from './validate.js';
export type { ValidationIssue } from './validate.js';
