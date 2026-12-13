/**
 * Static-site entry for one lesson. Served/built by `npm run dev:lesson` / `npm run build:lesson`
 * (packages/tools), which provide `virtual:teach-me/lesson` for the chosen lesson.
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { assertValidLesson } from '@teach-me/lesson';
import { LessonPlayer } from '@teach-me/player';
import { components, lesson, manifest } from 'virtual:teach-me/lesson';

assertValidLesson(lesson);

const root = document.getElementById('root');
if (!root) throw new Error('#root missing');

createRoot(root).render(
  <StrictMode>
    <LessonPlayer lesson={lesson} components={components} {...(manifest ? { manifest } : {})} />
  </StrictMode>,
);
