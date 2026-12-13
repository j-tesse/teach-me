import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { assertValidLesson } from '@teach-me/lesson';
import { LessonPlayer } from '@teach-me/player';
import lesson from '../../../content/example/lesson.js';
import * as components from '../../../content/example/components.js';

assertValidLesson(lesson);

const root = document.getElementById('root');
if (!root) throw new Error('#root missing');

createRoot(root).render(
  <StrictMode>
    <LessonPlayer lesson={lesson} components={components} />
  </StrictMode>,
);
