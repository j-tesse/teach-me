// Scene components for composable-databases. Shared palette/helpers live in ./blocks.tsx.
// Scenes not yet animated are placeholders (replaced via the animate-scene skill).
import { useSceneTimeline } from '@teach-me/player';
import { LAYERS, LayerBlock, phraseTime } from './blocks';

// ---------------------------------------------------------------------------
// Scene 1 — monolith
// ---------------------------------------------------------------------------

const MONO = { x: 16, y: 6, w: 168, h: 168 };
const BAND = { x: 24, w: 152, h: 18, y0: 32, pitch: 19.5 };
/** After the crack: bands spread to fill the height, with small x offsets (loose blocks). */
const SPLIT = { y0: 10, pitch: 23.5, jitter: [0, 6, -4, 5, -6, 3, -2] };
const NOTE_X = 198;
/** Phrase in each segment's text at which each layer appears (top-down). */
const LAYER_CUES: readonly (readonly [string, string])[] = [
  ['layers-top', 'client protocol'],
  ['layers-top', 'SQL parser'],
  ['layers-top', 'planner and optimizer'],
  ['layers-bottom', 'execution engine'],
  ['layers-bottom', 'in-memory data format'],
  ['layers-bottom', 'storage engine'],
  ['layers-bottom', 'replication'],
];
const CODE_LINES = [118, 84, 132, 64, 104, 140, 76, 112, 92];

export function MonolithAnimation() {
  const ref = useSceneTimeline<SVGSVGElement>((tl, segments, { reducedMotion }) => {
    const rise = reducedMotion ? 0 : 12;
    const slide = reducedMotion ? 0 : -14;

    // hook — one solid block; "then vs now" build times.
    tl.fromTo('.mono', { opacity: 0, y: rise }, { opacity: 1, y: 0, duration: 0.8 }, 'hook')
      .fromTo('.then', { opacity: 0 }, { opacity: 1, duration: 0.5 }, 'hook+=0.6')
      .fromTo(
        '.then-bar',
        { attr: { width: 0 } },
        { attr: { width: 108 }, duration: 1, ease: 'power1.inOut' },
        'hook+=0.8',
      )
      .fromTo(
        '.now',
        { opacity: 0 },
        { opacity: 1, duration: 0.5 },
        phraseTime(segments, 'hook', 'Today'),
      )
      .fromTo(
        '.now-bar',
        { attr: { width: 0 } },
        { attr: { width: 20 }, duration: 0.4 },
        phraseTime(segments, 'hook', 'Today') + 0.2,
      );

    // one-codebase — the block fills with (custom) code; side note names examples.
    tl.to('.hook-note', { opacity: 0, duration: 0.4 }, 'one-codebase')
      .fromTo(
        '.code-line',
        { opacity: 0, scaleX: reducedMotion ? 1 : 0 },
        { opacity: 1, scaleX: 1, duration: 0.4, stagger: 0.08, transformOrigin: '0% 50%' },
        'one-codebase+=0.3',
      )
      .fromTo('.codebase-note', { opacity: 0 }, { opacity: 1, duration: 0.5 }, 'one-codebase+=0.5')
      .fromTo(
        '.custom-note',
        { opacity: 0 },
        { opacity: 1, duration: 0.5 },
        phraseTime(segments, 'one-codebase', 'almost every'),
      );

    // layers-top / layers-bottom — title becomes a header; bands appear as they're named.
    tl.to(['.code-line', '.codebase-note'], { opacity: 0, duration: 0.4 }, 'layers-top').to(
      '.mono-title',
      { attr: { y: 22, 'font-size': 13 }, duration: 0.6, ease: 'power2.inOut' },
      'layers-top',
    );
    LAYER_CUES.forEach(([seg, phrase], i) => {
      tl.fromTo(
        `.layer-${i}`,
        { opacity: 0, x: slide },
        { opacity: 1, x: 0, duration: 0.5, ease: 'power2.out' },
        phraseTime(segments, seg, phrase),
      );
    });

    // crack-apart — each layer flashes as "has an implementation", then the monolith splits.
    LAYERS.forEach((_, i) => {
      tl.fromTo(
        `.flash-${i}`,
        { opacity: 0 },
        { opacity: 0.45, duration: 0.25, yoyo: true, repeat: 1 },
        `crack-apart+=${0.3 + i * 0.15}`,
      );
    });
    const crack = phraseTime(segments, 'crack-apart', 'So the monolith');
    tl.to(['.mono-outline', '.mono-title'], { opacity: 0, duration: 0.6 }, crack);
    LAYERS.forEach((_, i) => {
      tl.to(
        `.layer-${i}`,
        {
          y: SPLIT.y0 + i * SPLIT.pitch - (BAND.y0 + i * BAND.pitch),
          x: reducedMotion ? 0 : (SPLIT.jitter[i] ?? 0),
          duration: 0.8,
          ease: reducedMotion ? 'none' : 'back.out(1.6)',
        },
        crack + i * 0.07,
      );
    });
    tl.fromTo('.block-studs', { opacity: 0 }, { opacity: 1, duration: 0.4 }, crack + 0.5);
  });

  return (
    <svg
      ref={ref}
      viewBox="0 0 320 180"
      role="img"
      aria-label={`A database drawn as seven separate stacked blocks, top to bottom: ${LAYERS.map(
        (l) => `${l.label} (${l.role})`,
      ).join(', ')}. Each layer is now an independent, off-the-shelf component.`}
    >
      <g className="mono" aria-hidden="true">
        <rect
          className="mono-outline"
          x={MONO.x}
          y={MONO.y}
          width={MONO.w}
          height={MONO.h}
          rx={10}
          fill="var(--tm-bg)"
          stroke="var(--tm-muted)"
          strokeWidth={1.5}
        />
        <text
          className="mono-title"
          x={MONO.x + MONO.w / 2}
          y={46}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={20}
          fontWeight={700}
          fill="var(--tm-text)"
        >
          Database
        </text>
        {CODE_LINES.map((w, i) => (
          <rect
            key={i}
            className="code-line"
            x={MONO.x + 16 + (i % 3 === 1 ? 10 : 0)}
            y={72 + i * 10}
            width={w}
            height={3}
            rx={1.5}
            fill="var(--tm-muted)"
            fillOpacity={0.45}
          />
        ))}
      </g>

      <g aria-hidden="true">
        {LAYERS.map((layer, i) => {
          const y = BAND.y0 + i * BAND.pitch;
          return (
            <g key={layer.id} className={`layer-${i}`}>
              <LayerBlock layer={layer} x={BAND.x} y={y} width={BAND.w} height={BAND.h} studs />
              <rect
                className={`flash-${i}`}
                x={BAND.x}
                y={y}
                width={BAND.w}
                height={BAND.h}
                rx={4}
                fill={layer.color}
                opacity={0}
              />
              <line
                x1={BAND.x + BAND.w + 6}
                x2={NOTE_X - 4}
                y1={y + BAND.h / 2}
                y2={y + BAND.h / 2}
                stroke="var(--tm-border)"
                strokeWidth={1}
              />
              <text
                x={NOTE_X}
                y={y + BAND.h / 2}
                dominantBaseline="central"
                fontSize={12}
                fill="var(--tm-muted)"
              >
                {layer.role}
              </text>
            </g>
          );
        })}
      </g>

      <g className="hook-note" aria-hidden="true" fontSize={12}>
        <g className="then">
          <text x={NOTE_X} y={56} fill="var(--tm-muted)">
            Then
          </text>
          <text x={NOTE_X + 108} y={56} textAnchor="end" fontWeight={600} fill="var(--tm-text)">
            ~10 years
          </text>
          <rect
            className="then-bar"
            x={NOTE_X}
            y={64}
            width={108}
            height={8}
            rx={4}
            fill="var(--tm-muted)"
          />
        </g>
        <g className="now">
          <text x={NOTE_X} y={100} fill="var(--tm-muted)">
            Now
          </text>
          <text x={NOTE_X + 108} y={100} textAnchor="end" fontWeight={600} fill="var(--tm-text)">
            1–2 years
          </text>
          <rect
            className="now-bar"
            x={NOTE_X}
            y={108}
            width={20}
            height={8}
            rx={4}
            fill="var(--tm-accent)"
          />
        </g>
      </g>

      <g className="codebase-note" aria-hidden="true" fontSize={12}>
        <text x={NOTE_X} y={62} fontSize={14} fontWeight={700} fill="var(--tm-text)">
          One codebase
        </text>
        <text x={NOTE_X} y={84} fill="var(--tm-muted)">
          e.g. Postgres,
        </text>
        <text x={NOTE_X} y={100} fill="var(--tm-muted)">
          Oracle in the ’90s
        </text>
        <text className="custom-note" x={NOTE_X} y={124} fontWeight={600} fill="var(--tm-text)">
          ≈ all custom code
        </text>
      </g>
    </svg>
  );
}

export function ArrowAnimation() {
  return (
    <svg viewBox="0 0 320 180" role="img" aria-label="TODO: Arrow as a shared memory format" />
  );
}

export function AnalyticalStorageAnimation() {
  return (
    <svg
      viewBox="0 0 320 180"
      role="img"
      aria-label="TODO: Parquet and Iceberg on object storage"
    />
  );
}

export function TransactionalStorageAnimation() {
  return (
    <svg viewBox="0 0 320 180" role="img" aria-label="TODO: LSM engine and Raft replication" />
  );
}

export function QueryEngineAnimation() {
  return <svg viewBox="0 0 320 180" role="img" aria-label="TODO: SQL text to results pipeline" />;
}

export function CaseStudiesAnimation() {
  return (
    <svg viewBox="0 0 320 180" role="img" aria-label="TODO: real databases built from blocks" />
  );
}

export function AssembleExplorer() {
  return <svg viewBox="0 0 320 180" role="img" aria-label="TODO: build your own database" />;
}

export function HardPartsAnimation() {
  return <svg viewBox="0 0 320 180" role="img" aria-label="TODO: the seams that remain hard" />;
}
