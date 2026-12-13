/**
 * Generate narration audio for a lesson.
 * Usage: npm run tts -- <slug> [--force]
 */
import { join } from 'node:path';
import { loadConfig } from '../config.js';
import { lessonDir, loadLesson } from '../lessons.js';
import { GeminiTtsClient } from '../tts/client.js';
import { generateNarration } from '../tts/generate.js';

async function main(argv: string[]): Promise<void> {
  const force = argv.includes('--force');
  const unknown = argv.filter((a) => a.startsWith('-') && a !== '--force');
  const [slug, ...extra] = argv.filter((a) => !a.startsWith('-'));
  if (!slug || extra.length > 0 || unknown.length > 0) {
    throw new Error('Usage: npm run tts -- <slug> [--force]');
  }

  const lesson = await loadLesson(slug);
  const config = loadConfig();
  const client = new GeminiTtsClient(config.geminiApiKey);
  const { generated, skipped, removed } = await generateNarration({
    lesson,
    outDir: join(lessonDir(slug), 'generated'),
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
