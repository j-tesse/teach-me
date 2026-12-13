import { defineLesson } from '@teach-me/lesson';

export default defineLesson({
  slug: 'example',
  title: 'Example Lesson',
  description: 'A tiny lesson showing the format: one narrated scene, one interactive scene.',
  scenes: [
    {
      id: 'intro',
      title: 'Introduction',
      kind: 'narrated',
      animation: 'IntroAnimation',
      narration: [
        { id: 'hello', text: 'Welcome! This is an example lesson.' },
        { id: 'circle', text: 'Watch the circle grow as I speak.' },
      ],
      checkpoint: { prompt: 'What happened to the circle?' },
    },
    {
      id: 'explore',
      title: 'Try it yourself',
      kind: 'interactive',
      component: 'CircleExplorer',
      intro: [{ id: 'drag', text: 'Drag the slider to change the radius.' }],
      checkpoint: {},
    },
  ],
});
