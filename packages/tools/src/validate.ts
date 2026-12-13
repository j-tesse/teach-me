import { existsSync } from 'node:fs';
import { join } from 'node:path';
import ts from 'typescript';
import type { Lesson } from '@teach-me/lesson';
import { lessonDir, loadLessonFrom } from './lessons.js';
import { componentNames } from './site/plugin.js';

/** Export names of a module, resolved by the TypeScript compiler (handles re-exports). */
export function moduleExports(file: string): string[] {
  const program = ts.createProgram([file], {
    jsx: ts.JsxEmit.Preserve,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    allowImportingTsExtensions: true,
    noEmit: true,
    skipLibCheck: true,
    types: [],
  });
  const source = program.getSourceFile(file);
  if (!source) throw new Error(`Cannot read ${file}`);
  const checker = program.getTypeChecker();
  const symbol = checker.getSymbolAtLocation(source);
  return symbol ? checker.getExportsOfModule(symbol).map((s) => s.name) : [];
}

/** Throws if `<dir>/components.tsx` doesn't export every component the lesson references. */
export function checkComponents(dir: string, lesson: Lesson): void {
  const file = join(dir, 'components.tsx');
  if (!existsSync(file)) throw new Error(`${lesson.slug}: missing ${file}`);
  const exported = new Set(moduleExports(file));
  const missing = componentNames(lesson).filter((n) => !exported.has(n));
  if (missing.length > 0) {
    throw new Error(
      `${lesson.slug}: components.tsx does not export ${missing.join(', ')} ` +
        `(referenced in lesson.ts)`,
    );
  }
}

/** Loads + validates `<dir>/lesson.ts` and checks its component references. */
export async function validateLessonDir(dir: string): Promise<Lesson> {
  const lesson = await loadLessonFrom(dir);
  checkComponents(dir, lesson);
  return lesson;
}

/** Validates `content/<slug>/`. */
export function validateLesson(slug: string): Promise<Lesson> {
  return validateLessonDir(lessonDir(slug));
}
