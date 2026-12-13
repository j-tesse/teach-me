/**
 * Validate lessons: lesson.ts format + component exports in components.tsx.
 * Usage: npm run validate -- [slug]   (no slug → every lesson in content/)
 */
import { listLessonSlugs } from '../lessons.js';
import { validateLesson } from '../validate.js';

async function main(argv: string[]): Promise<void> {
  if (argv.length > 1 || argv.some((a) => a.startsWith('-'))) {
    throw new Error('Usage: npm run validate -- [slug]');
  }
  const slugs = argv.length === 1 ? argv : listLessonSlugs();
  if (slugs.length === 0) throw new Error('No lessons found in content/');
  let failed = 0;
  for (const slug of slugs) {
    try {
      await validateLesson(slug);
      console.log(`✓ ${slug}`);
    } catch (err) {
      failed++;
      console.error(`✗ ${err instanceof Error ? err.message : String(err)}`);
    }
  }
  if (failed > 0) throw new Error(`${failed} of ${slugs.length} lesson(s) invalid`);
}

main(process.argv.slice(2)).catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err);
  process.exitCode = 1;
});
