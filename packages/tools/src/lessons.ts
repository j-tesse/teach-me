import { existsSync, readdirSync } from 'node:fs';
import { basename, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { assertValidLesson, type Lesson } from '@teach-me/lesson';

export const REPO_ROOT = fileURLToPath(new URL('../../..', import.meta.url));
export const CONTENT_DIR = join(REPO_ROOT, 'content');

export const lessonDir = (slug: string): string => join(CONTENT_DIR, slug);

/** Slugs of all lessons (folders in `content/` holding a `lesson.ts`), sorted. */
export function listLessonSlugs(): string[] {
  return readdirSync(CONTENT_DIR, { withFileTypes: true })
    .filter((e) => e.isDirectory() && existsSync(join(CONTENT_DIR, e.name, 'lesson.ts')))
    .map((e) => e.name)
    .sort();
}

/** Imports `content/<slug>/lesson.ts` and validates it; throws a readable error otherwise. */
export function loadLesson(slug: string): Promise<Lesson> {
  return loadLessonFrom(lessonDir(slug));
}

/** Imports `<dir>/lesson.ts` and validates it; its slug must match the folder name. */
export async function loadLessonFrom(dir: string): Promise<Lesson> {
  const slug = basename(dir);
  const file = join(dir, 'lesson.ts');
  if (!existsSync(file)) throw new Error(`No lesson at ${file}`);
  const mod = (await import(pathToFileURL(file).href)) as { default?: Lesson };
  const lesson = mod.default;
  if (!lesson) throw new Error(`${file} has no default export (use defineLesson)`);
  try {
    assertValidLesson(lesson);
  } catch (err) {
    throw new Error(`${slug}: ${(err as Error).message}`, { cause: err });
  }
  if (lesson.slug !== slug) throw new Error(`lesson.slug "${lesson.slug}" ≠ folder "${slug}"`);
  return lesson;
}
