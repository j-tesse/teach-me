/**
 * Serve a lesson with HMR.
 * Usage: npm run dev:lesson -- <slug>
 */
import { createServer } from 'vite';
import { loadLesson } from '../lessons.js';
import { lessonViteConfig } from '../site/build.js';

async function main(argv: string[]): Promise<void> {
  const [slug, ...extra] = argv;
  if (!slug || slug.startsWith('-') || extra.length > 0) {
    throw new Error('Usage: npm run dev:lesson -- <slug>');
  }
  const lesson = await loadLesson(slug);
  const server = await createServer(lessonViteConfig(slug, lesson));
  await server.listen();
  server.printUrls();
  server.bindCLIShortcuts({ print: true });
}

main(process.argv.slice(2)).catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err);
  process.exitCode = 1;
});
