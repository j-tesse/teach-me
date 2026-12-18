// Shared visual language for the composable-databases lesson: one fixed color per
// database layer, plus block-drawing helpers reused across scenes.
import type { SVGProps } from 'react';
import type { SegmentTiming } from '@teach-me/player';

export type LayerId =
  'interface' | 'sql' | 'optimizer' | 'execution' | 'memory' | 'storage' | 'replication';

export interface Layer {
  id: LayerId;
  /** Full label, e.g. inside a stack block. */
  label: string;
  /** Short label for small chips. */
  short: string;
  /** What the layer does, in a few words. */
  role: string;
  /** Mid-tone hue: readable as a stroke/stripe on both light and dark surfaces. */
  color: string;
}

/** Top-down order of a database stack. Colors are fixed for the whole lesson. */
export const LAYERS: readonly Layer[] = [
  {
    id: 'interface',
    label: 'Client protocol',
    short: 'Interface',
    role: 'drivers connect',
    color: '#7950f2',
  },
  { id: 'sql', label: 'SQL parser', short: 'SQL', role: 'text → tree', color: '#1c7ed6' },
  {
    id: 'optimizer',
    label: 'Planner / optimizer',
    short: 'Optimizer',
    role: 'decides how to run',
    color: '#0c9fb5',
  },
  {
    id: 'execution',
    label: 'Execution engine',
    short: 'Execution',
    role: 'runs the plan',
    color: '#e8930c',
  },
  {
    id: 'memory',
    label: 'In-memory format',
    short: 'Arrow',
    role: 'data in RAM',
    color: '#e64980',
  },
  {
    id: 'storage',
    label: 'Storage engine',
    short: 'Storage',
    role: 'bytes on disk',
    color: '#2f9e44',
  },
  {
    id: 'replication',
    label: 'Replication',
    short: 'Replication',
    role: 'copies elsewhere',
    color: '#a5743a',
  },
];

export const LAYER: Readonly<Record<LayerId, Layer>> = Object.fromEntries(
  LAYERS.map((l) => [l.id, l]),
) as Record<LayerId, Layer>;

/** Translucent tint of the layer color; works on light and dark surfaces. */
export const TINT_OPACITY = 0.18;

export interface LayerBlockProps extends Omit<SVGProps<SVGGElement>, 'x' | 'y'> {
  layer: Layer;
  x: number;
  y: number;
  width: number;
  height: number;
  /** Text inside the block (defaults to `layer.label`; pass `null` for none). */
  text?: string | null;
  /**
   * 'stock': off-the-shelf part (tinted fill, solid outline).
   * 'custom': built in-house (no fill, dashed outline) — distinguishable without color.
   */
  variant?: 'stock' | 'custom';
  /** Lego-style studs on top (classNamed `block-studs` so scenes can animate them). */
  studs?: boolean;
  fontSize?: number;
}

/**
 * A rounded block for one layer: tinted body, colored outline, color stripe on the
 * left, and a text label in the theme text color (meaning never rests on color alone).
 * Coordinates are local; position the outer <g> via `x`/`y` or animate it with GSAP.
 */
export function LayerBlock({
  layer,
  x,
  y,
  width,
  height,
  text = layer.label,
  variant = 'stock',
  studs = false,
  fontSize = 12,
  ...rest
}: LayerBlockProps) {
  const custom = variant === 'custom';
  const studW = Math.min(14, width / 8);
  return (
    <g transform={`translate(${x} ${y})`} data-layer={layer.id} {...rest}>
      {studs && (
        <g className="block-studs" aria-hidden="true">
          {[0.22, 0.5, 0.78].map((f) => (
            <rect
              key={f}
              x={width * f - studW / 2}
              y={-3}
              width={studW}
              height={4}
              rx={1.5}
              fill={layer.color}
            />
          ))}
        </g>
      )}
      <rect
        width={width}
        height={height}
        rx={4}
        fill={custom ? 'var(--tm-surface)' : layer.color}
        fillOpacity={custom ? 1 : TINT_OPACITY}
        stroke={layer.color}
        strokeWidth={1.5}
        strokeDasharray={custom ? '4 3' : undefined}
      />
      {!custom && <rect x={0} width={4} height={height} rx={2} fill={layer.color} />}
      {text !== null && (
        <text
          x={custom ? 8 : 11}
          y={height / 2}
          dominantBaseline="central"
          fontSize={fontSize}
          fontWeight={600}
          fill="var(--tm-text)"
        >
          {text}
        </text>
      )}
    </g>
  );
}

export interface BatchIconProps extends Omit<SVGProps<SVGGElement>, 'x' | 'y'> {
  x: number;
  y: number;
  /** Overall height; width follows from the 3 column bars. */
  size?: number;
}

/**
 * Tiny Arrow record batch glyph: three column bars in the memory-layer color.
 * Use for "a columnar batch" moving between components.
 */
export function BatchIcon({ x, y, size = 14, ...rest }: BatchIconProps) {
  const w = size * 0.28;
  const gap = size * 0.08;
  return (
    <g transform={`translate(${x} ${y})`} aria-hidden="true" {...rest}>
      {[0, 1, 2].map((i) => (
        <rect
          key={i}
          x={i * (w + gap)}
          width={w}
          height={size}
          rx={1}
          fill={LAYER.memory.color}
          fillOpacity={i === 1 ? 0.65 : 1}
        />
      ))}
    </g>
  );
}

/**
 * Timeline position (seconds) at which `phrase` is roughly spoken within a segment,
 * estimated from its character offset in the text. Robust to estimated vs. measured
 * durations, since it scales with the segment. Falls back to the segment start.
 */
export function phraseTime(
  segments: readonly SegmentTiming[],
  segmentId: string,
  phrase: string,
): number {
  const seg = segments.find((s) => s.id === segmentId);
  if (!seg) return 0;
  const i = seg.text.indexOf(phrase);
  return seg.start + (i < 0 ? 0 : (i / seg.text.length) * seg.duration);
}
