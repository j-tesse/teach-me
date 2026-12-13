import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { defineLesson } from '@teach-me/lesson';
import { componentNames, lessonHtml, lessonModuleCode } from './plugin.js';
import { indexHtml } from './build.js';

const lesson = defineLesson({
  slug: 'demo',
  title: 'A <b>"demo"</b>',
  description: 'Learn & explore',
  scenes: [
    {
      id: 'a',
      title: 'A',
      kind: 'narrated',
      animation: 'Anim',
      narration: [{ id: 'one', text: 'One.' }],
      checkpoint: {},
    },
    { id: 'b', title: 'B', kind: 'interactive', component: 'Explore', checkpoint: {} },
    { id: 'c', title: 'C', kind: 'interactive', component: 'Anim', checkpoint: {} },
  ],
});

describe('lessonModuleCode', () => {
  it('imports referenced components by name in strict mode', () => {
    const code = lessonModuleCode({
      lessonDir: '/x',
      lesson,
      manifest: undefined,
      strictComponents: true,
    });
    expect(componentNames(lesson)).toEqual(['Anim', 'Explore']);
    expect(code).toContain('import { Anim, Explore } from "/x/components.tsx";');
    expect(code).toContain('export const manifest = undefined;');
  });

  it('turns manifest audio into asset imports and skips missing files', () => {
    const dir = mkdtempSync(join(tmpdir(), 'tm-plugin-'));
    mkdirSync(join(dir, 'generated', 'a'), { recursive: true });
    writeFileSync(join(dir, 'generated', 'a', 'one.wav'), '');
    const warnings: string[] = [];
    const code = lessonModuleCode({
      lessonDir: dir,
      lesson,
      manifest: {
        scenes: {
          a: { one: { src: 'a/one.wav', duration: 1.5, hash: 'h' } },
          b: { gone: { src: 'b/gone.wav', duration: 2 } },
        },
      },
      strictComponents: false,
      warn: (m) => warnings.push(m),
    });
    expect(code).toContain('export * as components from');
    expect(code).toContain(
      `import audio0 from ${JSON.stringify(join(dir, 'generated/a/one.wav?url'))};`,
    );
    expect(code).toContain('"a": { "one": { src: audio0, duration: 1.5 } }');
    expect(code).toContain('"b": {  }');
    expect(warnings).toHaveLength(1);
  });
});

describe('html', () => {
  it('injects escaped title and description', () => {
    const html = lessonHtml('<head><title>x</title></head>', lesson);
    expect(html).toContain('<title>A &lt;b&gt;&quot;demo&quot;&lt;/b&gt;</title>');
    expect(html).toContain('<meta name="description" content="Learn &amp; explore" />');
  });

  it('index links each lesson relatively', () => {
    expect(indexHtml([lesson])).toContain('<a href="./demo/">');
  });
});
