import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { assertValidLesson, type NarrationManifest } from '@teach-me/lesson';
import { LessonPlayer } from '@teach-me/player';
import lesson from '../../../content/example/lesson.js';
import * as components from '../../../content/example/components.js';

assertValidLesson(lesson);

// Generated narration (`npm run tts -- example`) is optional; without it timings are estimated.
const GENERATED = '../../../content/example/generated/';
const manifestFile = import.meta.glob<NarrationManifest>(
  '../../../content/example/generated/manifest.json',
  { eager: true, import: 'default' },
);
const audioUrls = import.meta.glob<string>('../../../content/example/generated/**/*.wav', {
  eager: true,
  query: '?url',
  import: 'default',
});

/** Manifest `src`s are relative to the manifest; map them to Vite-served URLs. */
function loadManifest(): NarrationManifest | undefined {
  const raw = Object.values(manifestFile)[0];
  if (!raw) return undefined;
  const scenes: NarrationManifest['scenes'] = {};
  for (const [sceneId, segs] of Object.entries(raw.scenes)) {
    scenes[sceneId] = {};
    for (const [segId, audio] of Object.entries(segs)) {
      const url = audioUrls[GENERATED + audio.src];
      if (url) scenes[sceneId][segId] = { ...audio, src: url };
    }
  }
  return { scenes };
}

const manifest = loadManifest();

const root = document.getElementById('root');
if (!root) throw new Error('#root missing');

createRoot(root).render(
  <StrictMode>
    <LessonPlayer lesson={lesson} components={components} {...(manifest ? { manifest } : {})} />
  </StrictMode>,
);
