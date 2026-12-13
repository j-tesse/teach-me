import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { Lesson, NarrationManifest } from '@teach-me/lesson';
import type { TtsClient, TtsRequest } from './client.js';
import { ttsPrompt } from './client.js';
import { DEFAULT_VOICE, generateNarration } from './generate.js';
import { parsePcmMimeType, pcmToWav, wavDuration } from './wav.js';

/** Fake TTS: 0.5s of silence per word at 24 kHz mono 16-bit. */
class FakeTts implements TtsClient {
  calls: TtsRequest[] = [];
  failOn?: string;
  constructor(readonly model = 'fake-tts') {}
  async synthesize(req: TtsRequest): Promise<Uint8Array> {
    this.calls.push(req);
    if (req.text === this.failOn) throw new Error('boom');
    const words = req.text.split(/\s+/).length;
    return pcmToWav(new Uint8Array(words * 24000));
  }
}

const lesson = (o: Partial<Lesson> = {}): Lesson => ({
  slug: 'demo',
  title: 'Demo',
  description: 'Demo.',
  scenes: [
    {
      id: 'intro',
      title: 'Intro',
      kind: 'narrated',
      animation: 'A',
      narration: [
        { id: 'hello', text: 'Hello there' },
        { id: 'more', text: 'One two three four' },
      ],
      checkpoint: {},
    },
    {
      id: 'play',
      title: 'Play',
      kind: 'interactive',
      component: 'B',
      intro: [{ id: 'drag', text: 'Drag' }],
      checkpoint: {},
    },
  ],
  ...o,
});

let dir: string;
beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'tts-'));
});
afterEach(async () => {
  await rm(dir, { recursive: true, force: true });
});

const readManifest = async () =>
  JSON.parse(await readFile(join(dir, 'manifest.json'), 'utf8')) as NarrationManifest;

const files = async () =>
  (await readdir(dir, { recursive: true }))
    .map((f) => f.split('\\').join('/'))
    .filter((f) => f.endsWith('.wav'))
    .sort();

describe('generateNarration', () => {
  it('generates every segment, including interactive intros, with measured durations', async () => {
    const client = new FakeTts();
    const res = await generateNarration({ lesson: lesson(), outDir: dir, client });

    expect(res.generated).toEqual(['intro/hello', 'intro/more', 'play/drag']);
    expect(client.calls.map((c) => c.voice)).toEqual(Array(3).fill(DEFAULT_VOICE));
    expect(await files()).toEqual(['intro/hello.wav', 'intro/more.wav', 'play/drag.wav']);

    const m = await readManifest();
    expect(m).toEqual(res.manifest);
    expect(m.scenes.intro?.hello).toMatchObject({ src: 'intro/hello.wav', duration: 1 });
    expect(m.scenes.intro?.more?.duration).toBe(2);
    expect(m.scenes.play?.drag?.duration).toBe(0.5);
    expect(m.scenes.intro?.hello?.hash).toMatch(/^[0-9a-f]{16}$/);
  });

  it('skips unchanged segments and regenerates changed text, voice, style or model', async () => {
    await generateNarration({ lesson: lesson(), outDir: dir, client: new FakeTts() });

    let client = new FakeTts();
    let res = await generateNarration({ lesson: lesson(), outDir: dir, client });
    expect(client.calls).toEqual([]);
    expect(res.skipped).toHaveLength(3);

    const edited = lesson();
    const first = edited.scenes[0];
    if (first?.kind !== 'narrated' || !first.narration[0]) throw new Error('fixture');
    first.narration[0].text = 'Hi';
    client = new FakeTts();
    res = await generateNarration({ lesson: edited, outDir: dir, client });
    expect(res.generated).toEqual(['intro/hello']);
    expect((await readManifest()).scenes.intro?.hello?.duration).toBe(0.5);

    client = new FakeTts();
    const styled = lesson({ narration: { voice: 'Puck', style: 'Calmly' } });
    res = await generateNarration({ lesson: styled, outDir: dir, client });
    expect(res.generated).toHaveLength(3);
    expect(client.calls[0]).toEqual({ text: 'Hello there', voice: 'Puck', style: 'Calmly' });

    client = new FakeTts('fake-tts-2');
    res = await generateNarration({ lesson: styled, outDir: dir, client });
    expect(res.generated).toHaveLength(3);
  });

  it('regenerates everything with force, and when an audio file is missing', async () => {
    await generateNarration({ lesson: lesson(), outDir: dir, client: new FakeTts() });

    let client = new FakeTts();
    await generateNarration({ lesson: lesson(), outDir: dir, client, force: true });
    expect(client.calls).toHaveLength(3);

    await rm(join(dir, 'play/drag.wav'));
    client = new FakeTts();
    const res = await generateNarration({ lesson: lesson(), outDir: dir, client });
    expect(res.generated).toEqual(['play/drag']);
  });

  it('removes orphaned audio and emptied scene folders', async () => {
    await generateNarration({ lesson: lesson(), outDir: dir, client: new FakeTts() });
    await writeFile(join(dir, 'stray.wav'), '');

    const trimmed = lesson();
    trimmed.scenes = trimmed.scenes.slice(0, 1);
    const first = trimmed.scenes[0];
    if (first?.kind !== 'narrated') throw new Error('fixture');
    first.narration = first.narration.slice(0, 1);

    const res = await generateNarration({ lesson: trimmed, outDir: dir, client: new FakeTts() });
    expect(res.removed.sort()).toEqual(['intro/more.wav', 'play/drag.wav', 'stray.wav']);
    expect(await files()).toEqual(['intro/hello.wav']);
    expect(await readdir(dir)).not.toContain('play');
    expect(Object.keys((await readManifest()).scenes)).toEqual(['intro']);
  });

  it('saves progress before propagating a TTS failure', async () => {
    const client = new FakeTts();
    client.failOn = 'Drag';
    await expect(generateNarration({ lesson: lesson(), outDir: dir, client })).rejects.toThrow(
      /play\/drag.*boom/,
    );
    const m = await readManifest();
    expect(Object.keys(m.scenes.intro ?? {})).toEqual(['hello', 'more']);

    const retry = new FakeTts();
    await generateNarration({ lesson: lesson(), outDir: dir, client: retry });
    expect(retry.calls.map((c) => c.text)).toEqual(['Drag']);
  });
});

describe('wav helpers', () => {
  it('round-trips duration and parses PCM mime types', () => {
    expect(wavDuration(pcmToWav(new Uint8Array(48000)))).toBe(1);
    expect(parsePcmMimeType('audio/L16;codec=pcm;rate=16000')).toEqual({
      sampleRate: 16000,
      channels: 1,
      bitsPerSample: 16,
    });
    expect(() => wavDuration(new Uint8Array(8))).toThrow();
  });

  it('prefixes style instructions to the prompt', () => {
    expect(ttsPrompt({ text: 'Hi.', voice: 'Kore' })).toBe('Hi.');
    expect(ttsPrompt({ text: 'Hi.', voice: 'Kore', style: 'Say warmly:' })).toBe('Say warmly: Hi.');
  });
});
