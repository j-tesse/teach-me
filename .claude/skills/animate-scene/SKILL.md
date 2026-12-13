---
name: animate-scene
description: Implement a lesson scene's component in content/<slug>/components.tsx — a GSAP SVG animation synced to narration segments, or an interactive visualization — using the player hooks. Use when animating, building, or fixing a scene's visuals.
---

# Animate a scene

Hooks (`@teach-me/player`, source `packages/player/src/sceneContext.tsx`); reference: `content/example/components.tsx`. Scene components are named exports, take **no props**, render inside the player stage.

## Narrated (`animation`)

```tsx
export function SlopeAnimation() {
  const ref = useSceneTimeline<SVGSVGElement>((tl, segments) => {
    tl.fromTo('.axis', { opacity: 0 }, { opacity: 1, duration: 0.6 }, 'draw-axis').to(
      '.line',
      { attr: { x2: 280 }, duration: 1.5 },
      'show-slope+=0.3',
    );
  });
  return (
    <svg ref={ref} viewBox="0 0 320 180" role="img" aria-label="…">
      …
    </svg>
  );
}
```

- The timeline is paused; the player seeks it to narration time (play/pause/seek/replay just work). Never call `tl.play()` or use `gsap.to` outside the timeline.
- Each segment id is a label at its start: position tweens with `'<seg-id>'` / `'<seg-id>+=0.4'`. `segments` gives `{ id, start, duration }` if a tween should span a segment.
- Selectors are scoped to the ref'd root; use classNames, not global ids. Set initial states with `fromTo` (or `tl.set(…, 0)`) so seeking backwards restores them.
- Durations are estimated from text until TTS runs, then measured — always key to labels, never absolute seconds.
- Use `useNarration()` (re-renders every frame) only for non-GSAP UI like highlighting the current step.

## Interactive (`component`)

- Plain React state + SVG; controls are real form elements (`<input type="range">`, `<button>`) with labels.
- Optional `intro` narration: `useNarration().segmentId` to highlight the control being described; `useSceneTimeline` also works for intro animations.

## Always

- Responsive: `viewBox`, no fixed width/height (or cap with CSS `max-width`); text ≥ ~12 units at 320 wide.
- Colors via player CSS vars (`var(--tm-accent)`, `--tm-text`, `--tm-muted`, `--tm-success`, `--tm-border`, `--tm-surface`) — they handle dark mode. Don't encode meaning by color alone.
- Accessibility: `role="img"` + `aria-label` describing the final state (or `<title>`); decorative parts `aria-hidden`; keyboard-operable controls; visible focus.
- Reduced motion: the player already seeks timelines to the end of the current segment (each segment snaps to its end state), so key every tween to its segment's label and the end states stay correct. Build fn gets `(tl, segments, { reducedMotion })` (timeline rebuilt on change) — drop decorative movement (scale/slide) there. Outside GSAP (CSS transitions, interactive scenes) use `useReducedMotion()`.
- Lesson-specific helpers stay in `content/<slug>/`; anything reusable across lessons goes in `packages/player`.

## Verify

1. `npm run validate -- <slug> && npm run typecheck && npm run lint`
2. `npm run dev:lesson -- <slug>` (background); open the URL, check the scene: plays in sync, pause/seek/replay, scene jumps, narrow viewport, dark mode, reduced motion (DevTools → Rendering → emulate `prefers-reduced-motion`). A "Missing component" box means the export name doesn't match `lesson.ts`.
