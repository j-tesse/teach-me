export interface LessonPlayerProps {
  title: string;
}

/** Placeholder for the shared lesson player. */
export function LessonPlayer({ title }: LessonPlayerProps) {
  return (
    <main aria-label="Lesson player">
      <h1>{title}</h1>
    </main>
  );
}
