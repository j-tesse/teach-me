import { createHash } from 'node:crypto';
import { access, mkdir, readFile, readdir, rm, rmdir, writeFile } from 'node:fs/promises';
import { dirname, join, relative, sep } from 'node:path';
import type { Lesson, NarrationManifest, NarrationSegment } from '@teach-me/lesson';
import type { TtsClient, TtsRequest } from './client.js';
import { wavDuration } from './wav.js';

export const DEFAULT_VOICE = 'Kore';
export const MANIFEST_FILE = 'manifest.json';
const AUDIO_EXT = '.wav';

export interface GenerateOptions {
  lesson: Lesson;
  /** `content/<slug>/generated/` */
  outDir: string;
  client: TtsClient;
  /** Regenerate every segment, ignoring cached hashes. */
  force?: boolean;
  log?: (msg: string) => void;
}

export interface GenerateResult {
  manifest: NarrationManifest;
  generated: string[];
  skipped: string[];
  removed: string[];
}

export function segmentHash(req: TtsRequest, model: string): string {
  const key = JSON.stringify([req.text, req.voice, req.style ?? null, model]);
  return createHash('sha256').update(key).digest('hex').slice(0, 16);
}

/** Every narration segment in lesson order: narrated scenes + interactive intros. */
function allSegments(lesson: Lesson): { sceneId: string; segment: NarrationSegment }[] {
  return lesson.scenes.flatMap((scene) =>
    (scene.kind === 'narrated' ? scene.narration : (scene.intro ?? [])).map((segment) => ({
      sceneId: scene.id,
      segment,
    })),
  );
}

async function readManifest(path: string): Promise<NarrationManifest> {
  try {
    return JSON.parse(await readFile(path, 'utf8')) as NarrationManifest;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') return { scenes: {} };
    throw err;
  }
}

async function exists(path: string): Promise<boolean> {
  return access(path).then(
    () => true,
    () => false,
  );
}

async function listFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true, recursive: true }).catch(() => []);
  return entries.filter((e) => e.isFile()).map((e) => join(e.parentPath, e.name));
}

/**
 * Generates narration audio for every segment whose (text, voice, style, model) hash
 * changed, writes `manifest.json`, and deletes audio no longer referenced.
 * Audio lives at `<scene>/<segment>.wav`; manifest `src`s are relative to the manifest.
 */
export async function generateNarration(opts: GenerateOptions): Promise<GenerateResult> {
  const { lesson, outDir, client, force = false, log = () => {} } = opts;
  const manifestPath = join(outDir, MANIFEST_FILE);
  const previous = await readManifest(manifestPath);
  const voice = lesson.narration?.voice ?? DEFAULT_VOICE;
  const style = lesson.narration?.style;

  const manifest: NarrationManifest = { scenes: {} };
  const result: GenerateResult = { manifest, generated: [], skipped: [], removed: [] };
  const save = async () => {
    await mkdir(outDir, { recursive: true });
    await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
  };

  for (const { sceneId, segment } of allSegments(lesson)) {
    const key = `${sceneId}/${segment.id}`;
    const src = `${key}${AUDIO_EXT}`;
    const file = join(outDir, sceneId, `${segment.id}${AUDIO_EXT}`);
    const req: TtsRequest = { text: segment.text, voice, ...(style ? { style } : {}) };
    const hash = segmentHash(req, client.model);
    const scene = (manifest.scenes[sceneId] ??= {});

    const cached = previous.scenes[sceneId]?.[segment.id];
    if (!force && cached?.hash === hash && cached.src === src && (await exists(file))) {
      scene[segment.id] = cached;
      result.skipped.push(key);
      continue;
    }

    log(`generating ${key}`);
    let wav: Uint8Array;
    try {
      wav = await client.synthesize(req);
    } catch (err) {
      // Keep progress made so far (plus untouched old entries) so a rerun resumes.
      for (const [sid, segs] of Object.entries(previous.scenes)) {
        for (const [id, audio] of Object.entries(segs)) {
          (manifest.scenes[sid] ??= {})[id] ??= audio;
        }
      }
      await save();
      throw new Error(`TTS failed for ${key}: ${(err as Error).message}`, { cause: err });
    }
    const duration = Math.round(wavDuration(wav) * 1000) / 1000;
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, wav);
    scene[segment.id] = { src, duration, hash };
    result.generated.push(key);
  }

  await save();

  // Remove audio for deleted/renamed segments, then any emptied scene folders.
  const keep = new Set(
    Object.values(manifest.scenes).flatMap((segs) =>
      Object.values(segs).map((a) => join(outDir, ...a.src.split('/'))),
    ),
  );
  for (const file of await listFiles(outDir)) {
    if (file.endsWith(AUDIO_EXT) && !keep.has(file)) {
      await rm(file);
      result.removed.push(relative(outDir, file).split(sep).join('/'));
      await rmdir(dirname(file)).catch(() => {}); // only succeeds if now empty
    }
  }
  for (const r of result.removed) log(`removed ${r}`);

  return result;
}
