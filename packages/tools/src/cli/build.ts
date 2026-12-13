/**
 * Build static sites.
 * Usage: npm run build:lesson -- <slug>   → content/<slug>/dist/
 *        npm run build:all                → site/ (every lesson + index page)
 */
import { relative } from 'node:path';
import { REPO_ROOT } from '../lessons.js';
import { SITE_DIR, buildLesson, buildSite } from '../site/build.js';

async function main(argv: string[]): Promise<void> {
  const all = argv.includes('--all');
  const unknown = argv.filter((a) => a.startsWith('-') && a !== '--all');
  const positional = argv.filter((a) => !a.startsWith('-'));
  const [slug] = positional;

  if (all && positional.length === 0 && unknown.length === 0) {
    const slugs = await buildSite();
    console.log(`Built ${slugs.length} lesson(s) into ${relative(REPO_ROOT, SITE_DIR)}/`);
    return;
  }
  if (!slug || all || positional.length > 1 || unknown.length > 0) {
    throw new Error('Usage: npm run build:lesson -- <slug>  |  npm run build:all');
  }
  const { outDir } = await buildLesson(slug);
  console.log(`Built ${slug} into ${relative(REPO_ROOT, outDir)}/`);
}

main(process.argv.slice(2)).catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err);
  process.exitCode = 1;
});
