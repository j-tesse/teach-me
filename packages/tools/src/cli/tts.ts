/**
 * Generate narration audio for a lesson.
 * Usage: npm run tts -- <slug> [--force]
 */
import { fileURLToPath, pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { assertValidLesson, type Lesson } from '@teach-me/lesson';
import { loadConfig } from '../config.js';
import { GeminiTtsClient } from '../tts/client.js';
import { generateNarration } from '../tts/generate.js';

const CONTENT_DIR = fileURLToPath(new URL('../../../../content', import.meta.url));

async function main(argv: string[]): Promise<void> {
  const force = argv.includes('--force');
  const unknown = argv.filter((a) => a.startsWith('-') && a !== '--force');
  const [slug, ...extra] = argv.filter((a) => !a.startsWith('-'));
  if (!slug || extra.length > 0 || unknown.length > 0) {
    throw new Error('Usage: npm run tts -- <slug> [--force]');
  }

  const lessonDir = join(CONTENT_DIR, slug);
  const mod = (await import(pathToFileURL(join(lessonDir, 'lesson.ts')).href)) as {
    default: Lesson;
  };
  const lesson = mod.default;
  assertValidLesson(lesson);
  if (lesson.slug !== slug) throw new Error(`lesson.slug "${lesson.slug}" ≠ folder "${slug}"`);

  const config = loadConfig();
  const client = new GeminiTtsClient(config.geminiApiKey);
  const { generated, skipped, removed } = await generateNarration({
    lesson,
    outDir: join(lessonDir, 'generated'),
    client,
    force,
    log: (msg) => console.log(msg),
  });
  console.log(
    `${slug}: ${generated.length} generated, ${skipped.length} unchanged, ${removed.length} removed (model ${client.model})`,
  );
}

main(process.argv.slice(2)).catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err);
  process.exitCode = 1;
});
