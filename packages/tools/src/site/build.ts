import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import react from '@vitejs/plugin-react';
import { build, type InlineConfig } from 'vite';
import type { Lesson } from '@teach-me/lesson';
import { REPO_ROOT, lessonDir, listLessonSlugs } from '../lessons.js';
import { validateLesson } from '../validate.js';
import { escapeHtml, lessonPlugin } from './plugin.js';

const PLAYER_DIR = join(REPO_ROOT, 'packages', 'player');
/** Shared app entry (index.html + main.tsx) used for every lesson. */
const APP_DIR = join(PLAYER_DIR, 'app');
export const SITE_DIR = join(REPO_ROOT, 'site');

/** Vite config serving/building `content/<slug>/` with the shared player app. */
export function lessonViteConfig(slug: string, lesson: Lesson): InlineConfig {
  const dir = lessonDir(slug);
  return {
    configFile: false,
    root: APP_DIR,
    // Relative URLs: the output works from any subpath (e.g. GitHub Pages).
    base: './',
    cacheDir: join(REPO_ROOT, 'node_modules', '.vite', 'lessons', slug),
    // Optional lesson-specific static files, copied as-is.
    publicDir: join(dir, 'public'),
    plugins: [react(), lessonPlugin(dir, lesson)],
    resolve: {
      alias: { '@teach-me/player': join(PLAYER_DIR, 'src', 'index.ts') },
      dedupe: ['react', 'react-dom'],
    },
    server: { fs: { allow: [REPO_ROOT] } },
    build: { outDir: join(dir, 'dist'), emptyOutDir: true },
  };
}

/** Validates and builds one lesson into `content/<slug>/dist/`. Returns the output dir. */
export async function buildLesson(slug: string): Promise<{ lesson: Lesson; outDir: string }> {
  const lesson = await validateLesson(slug);
  const config = lessonViteConfig(slug, lesson);
  await build(config);
  return { lesson, outDir: join(lessonDir(slug), 'dist') };
}

/** Builds every lesson and assembles `site/` (one folder per lesson + an index page). */
export async function buildSite(): Promise<string[]> {
  const slugs = listLessonSlugs();
  if (slugs.length === 0) throw new Error('No lessons found in content/');
  // Load (and validate) all lessons up front so a bad lesson fails before any build work.
  for (const slug of slugs) await validateLesson(slug);

  rmSync(SITE_DIR, { recursive: true, force: true });
  mkdirSync(SITE_DIR, { recursive: true });
  const lessons: Lesson[] = [];
  for (const slug of slugs) {
    const { lesson, outDir } = await buildLesson(slug);
    cpSync(outDir, join(SITE_DIR, slug), { recursive: true });
    lessons.push(lesson);
  }
  writeFileSync(join(SITE_DIR, 'index.html'), indexHtml(lessons));
  // GitHub Pages: serve files as-is (no Jekyll processing).
  writeFileSync(join(SITE_DIR, '.nojekyll'), '');
  return slugs;
}

/** Plain index page linking to each lesson. */
export function indexHtml(lessons: Lesson[]): string {
  const items = [...lessons]
    .sort((a, b) => a.title.localeCompare(b.title))
    .map(
      (l) =>
        `      <li><a href="./${encodeURIComponent(l.slug)}/">${escapeHtml(l.title)}</a>` +
        `<p>${escapeHtml(l.description)}</p></li>`,
    )
    .join('\n');
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Lessons</title>
    <meta name="description" content="Self-paced interactive lessons." />
    <style>
      :root { color-scheme: light dark; font-family: system-ui, sans-serif; line-height: 1.5; }
      body { max-width: 42rem; margin: 0 auto; padding: 2rem 1rem; }
      ul { list-style: none; padding: 0; display: grid; gap: 1rem; }
      li { border: 1px solid color-mix(in srgb, currentColor 20%, transparent); border-radius: 0.75rem; padding: 1rem 1.25rem; }
      a { font-size: 1.15rem; font-weight: 600; }
      p { margin: 0.25rem 0 0; opacity: 0.8; }
    </style>
  </head>
  <body>
    <main>
      <h1>Lessons</h1>
      <ul>
${items}
      </ul>
    </main>
  </body>
</html>
`;
}
