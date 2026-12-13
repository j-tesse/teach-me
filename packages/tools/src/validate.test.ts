import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { moduleExports, validateLesson, validateLessonDir } from './validate.js';

const lessonSource = `export default {
  slug: 'demo',
  title: 'Demo',
  description: 'Demo lesson',
  scenes: [
    { id: 'a', title: 'A', kind: 'narrated', animation: 'Anim',
      narration: [{ id: 'one', text: 'One.' }], checkpoint: {} },
    { id: 'b', title: 'B', kind: 'interactive', component: 'Explore', checkpoint: {} },
  ],
};
`;

function fixture(components: Record<string, string>): string {
  const dir = join(mkdtempSync(join(tmpdir(), 'tm-validate-')), 'demo');
  mkdirSync(dir);
  writeFileSync(join(dir, 'lesson.ts'), lessonSource);
  for (const [name, src] of Object.entries(components)) writeFileSync(join(dir, name), src);
  return dir;
}

describe('validateLessonDir', () => {
  it('passes when all referenced components are exported (incl. re-exports)', async () => {
    const dir = fixture({
      'components.tsx': `export function Anim() { return null; }\nexport { Explore } from './more';\n`,
      'more.tsx': `export const Explore = () => null;\n`,
    });
    expect(moduleExports(join(dir, 'components.tsx')).sort()).toEqual(['Anim', 'Explore']);
    await expect(validateLessonDir(dir)).resolves.toMatchObject({ slug: 'demo' });
  });

  it('names missing component exports', async () => {
    const dir = fixture({ 'components.tsx': `export function Anim() { return null; }\n` });
    await expect(validateLessonDir(dir)).rejects.toThrow(
      'demo: components.tsx does not export Explore',
    );
  });

  it('fails without components.tsx', async () => {
    await expect(validateLessonDir(fixture({}))).rejects.toThrow(/missing .*components\.tsx/);
  });

  it('accepts the example lesson', async () => {
    await expect(validateLesson('example')).resolves.toMatchObject({ slug: 'example' });
  });
});
