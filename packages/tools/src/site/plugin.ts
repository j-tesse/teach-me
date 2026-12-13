import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import type { Lesson, NarrationManifest } from '@teach-me/lesson';
import type { Plugin } from 'vite';

export const LESSON_MODULE_ID = 'virtual:teach-me/lesson';
const RESOLVED_ID = '\0' + LESSON_MODULE_ID;

const str = (s: string): string => JSON.stringify(s);

export const escapeHtml = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Component export names a lesson references. */
export function componentNames(lesson: Lesson): string[] {
  const names = lesson.scenes.map((s) => (s.kind === 'narrated' ? s.animation : s.component));
  return [...new Set(names)].sort();
}

export interface LessonModuleOptions {
  lessonDir: string;
  lesson: Lesson;
  /** `manifest.json` contents, if TTS has been run. */
  manifest: NarrationManifest | undefined;
  /**
   * Build: import only the referenced components by name, so a missing export fails the build.
   * Dev: import the whole module, so lesson edits referencing new components work under HMR.
   */
  strictComponents: boolean;
  warn?: (msg: string) => void;
}

/** Source of `virtual:teach-me/lesson`: the lesson, its component registry and narration audio. */
export function lessonModuleCode(opts: LessonModuleOptions): string {
  const { lessonDir, lesson, manifest, strictComponents, warn } = opts;
  const componentsFile = join(lessonDir, 'components.tsx');
  const lines = [`export { default as lesson } from ${str(join(lessonDir, 'lesson.ts'))};`];

  if (strictComponents) {
    const names = componentNames(lesson);
    lines.push(`import { ${names.join(', ')} } from ${str(componentsFile)};`);
    lines.push(`export const components = { ${names.join(', ')} };`);
  } else {
    lines.push(`export * as components from ${str(componentsFile)};`);
  }

  if (!manifest) {
    lines.push('export const manifest = undefined;');
    return lines.join('\n') + '\n';
  }

  // Each audio file becomes an emitted asset; `src` is rewritten to its bundled URL.
  const generatedDir = join(lessonDir, 'generated');
  const scenes: string[] = [];
  let n = 0;
  for (const [sceneId, segments] of Object.entries(manifest.scenes)) {
    const entries: string[] = [];
    for (const [segId, audio] of Object.entries(segments)) {
      const file = resolve(generatedDir, audio.src);
      if (!existsSync(file)) {
        warn?.(`missing audio ${file} (${sceneId}/${segId}); using estimated timing`);
        continue;
      }
      const ident = `audio${n++}`;
      lines.push(`import ${ident} from ${str(file + '?url')};`);
      entries.push(`${str(segId)}: { src: ${ident}, duration: ${Number(audio.duration)} }`);
    }
    scenes.push(`${str(sceneId)}: { ${entries.join(', ')} }`);
  }
  lines.push(`export const manifest = { scenes: { ${scenes.join(', ')} } };`);
  return lines.join('\n') + '\n';
}

/** Injects lesson title + description into the app's `index.html`. */
export function lessonHtml(html: string, lesson: Lesson): string {
  const title = escapeHtml(lesson.title);
  const description = escapeHtml(lesson.description);
  const meta = [
    `<meta name="description" content="${description}" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
  ].join('\n    ');
  return html.replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>\n    ${meta}`);
}

/** Vite plugin providing `virtual:teach-me/lesson` and per-lesson HTML metadata. */
export function lessonPlugin(lessonDir: string, lesson: Lesson): Plugin {
  const manifestFile = join(lessonDir, 'generated', 'manifest.json');
  let strictComponents = true;
  return {
    name: 'teach-me-lesson',
    configResolved(config) {
      strictComponents = config.command === 'build';
    },
    resolveId(id) {
      return id === LESSON_MODULE_ID ? RESOLVED_ID : undefined;
    },
    load(id) {
      if (id !== RESOLVED_ID) return undefined;
      const manifest = existsSync(manifestFile)
        ? (JSON.parse(readFileSync(manifestFile, 'utf8')) as NarrationManifest)
        : undefined;
      return lessonModuleCode({
        lessonDir,
        lesson,
        manifest,
        strictComponents,
        warn: (msg) => this.warn(msg),
      });
    },
    configureServer(server) {
      // Reload when TTS output appears, changes or is removed (it may not exist at startup).
      server.watcher.add(manifestFile);
      const reload = (file: string) => {
        if (file !== manifestFile) return;
        const mod = server.moduleGraph.getModuleById(RESOLVED_ID);
        if (mod) server.moduleGraph.invalidateModule(mod);
        server.ws.send({ type: 'full-reload' });
      };
      server.watcher.on('add', reload).on('change', reload).on('unlink', reload);
    },
    transformIndexHtml(html) {
      return lessonHtml(html, lesson);
    },
  };
}
