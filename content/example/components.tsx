import { useId, useState } from 'react';
import { useNarration, useSceneTimeline } from '@teach-me/player';

/** Narrated: a circle fades in on "hello", then grows during "circle". */
export function IntroAnimation() {
  const ref = useSceneTimeline<SVGSVGElement>((tl) => {
    tl.fromTo('.dot', { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.8 }, 'hello')
      .fromTo('.label', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.6 }, 'hello+=0.4')
      .to('.dot', { attr: { r: 70 }, duration: 2, ease: 'power2.inOut' }, 'circle')
      .to('.label', { opacity: 0, duration: 0.4 }, 'circle');
  });
  return (
    <svg ref={ref} viewBox="0 0 320 180" role="img" aria-label="A circle that grows">
      <circle
        className="dot"
        cx="160"
        cy="90"
        r="24"
        fill="currentColor"
        style={{ color: 'var(--tm-accent)', transformOrigin: '160px 90px' }}
      />
      <text className="label" x="160" y="160" textAnchor="middle" fontSize="14" fill="currentColor">
        Hello!
      </text>
    </svg>
  );
}

/** Interactive: learner drags a slider to set the radius. */
export function CircleExplorer() {
  const [r, setR] = useState(40);
  const { segmentId } = useNarration();
  const id = useId();
  return (
    <div style={{ display: 'grid', gap: '1rem', justifyItems: 'center', padding: '1rem' }}>
      <svg
        viewBox="0 0 200 200"
        width="200"
        height="200"
        role="img"
        aria-label={`Circle, radius ${r}`}
      >
        <circle cx="100" cy="100" r={r} fill="var(--tm-accent)" />
      </svg>
      <label htmlFor={id} style={{ display: 'grid', gap: '0.25rem', justifyItems: 'center' }}>
        Radius: {r}
        <input
          id={id}
          type="range"
          min={5}
          max={95}
          value={r}
          onChange={(e) => setR(Number(e.target.value))}
          style={{ outline: segmentId === 'drag' ? '2px dashed var(--tm-accent)' : undefined }}
        />
      </label>
    </div>
  );
}
