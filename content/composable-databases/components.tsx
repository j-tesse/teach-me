// Scene components for composable-databases. Shared palette/helpers live in ./blocks.tsx.
// Scenes not yet animated are placeholders (replaced via the animate-scene skill).
import { useSceneTimeline } from '@teach-me/player';
import { BatchIcon, LAYER, LAYERS, LayerBlock, TINT_OPACITY, phraseTime } from './blocks';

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

// ---------------------------------------------------------------------------
// Scene 2 — arrow
// ---------------------------------------------------------------------------

const ARROW_COLOR = LAYER.memory.color;

/** Part A: five components in a ring (pairwise converters → one Arrow hub). */
const RING = { cx: 96, cy: 94, r: 64 };
const NODE = { w: 60, h: 22 };
const NODE_LABELS = ['Spark', 'Parquet', 'pandas', 'Java app', 'ML lib'];
const SWAP_LABEL = 'DuckDB';
const NODES = NODE_LABELS.map((label, i) => {
  const a = ((-90 + i * 72) * Math.PI) / 180;
  return { label, x: RING.cx + RING.r * Math.cos(a), y: RING.cy + RING.r * Math.sin(a) };
});
const PAIRS = NODES.flatMap((a, i) => NODES.slice(i + 1).map((b) => [a, b] as const));
const TOP_NODE = { x: RING.cx, y: RING.cy - RING.r };
const PANEL_X = 202;

/** Part B: a 3-row table (id, name, temp) pivoting into Arrow column buffers. */
const COLS = ['id', 'name', 'temp'] as const;
const ROWS = [
  ['1', 'Ulm', '12.5'],
  ['2', 'Oslo', null],
  ['3', 'Paris', '19.0'],
] as const;
const CELL = { w: 40, h: 18, pitch: 42 };
const TABLE = { x: 100, y: 64, rowPitch: 22, headY: 44 };
const BUF = { x: 110, validityX: 66, bitW: 10, bitPitch: 12, y: [36, 84, 114] as const };
const OFFSETS = { y: 62, h: 16, w: 20, pitch: 22 };
const BYTE_W = 10;
const NAME_BYTES = ROWS.map((r) => r[1]);
/** Start offset of each string in the byte buffer, plus the end offset. */
const OFFSET_VALUES = NAME_BYTES.reduce((acc, s, i) => [...acc, (acc[i] ?? 0) + s.length], [0]);

const bufY = (c: number): number => BUF.y[c] ?? 0;
const tableX = (c: number) => TABLE.x + c * CELL.pitch;
const tableY = (r: number) => TABLE.y + r * TABLE.rowPitch;
const bufX = (r: number) => BUF.x + r * CELL.pitch;

export function ArrowAnimation() {
  const ref = useSceneTimeline<SVGSVGElement>((tl, segments, { reducedMotion }) => {
    const rise = reducedMotion ? 0 : 8;
    const at = (seg: string, phrase: string) => phraseTime(segments, seg, phrase);
    const draw = (targets: string, pos: string | number, stagger = 0.06) =>
      tl.fromTo(
        targets,
        { strokeDashoffset: 1 },
        { strokeDashoffset: 0, duration: 0.5, stagger, ease: 'power1.inOut' },
        pos,
      );

    // converter-tangle — components, then a converter on every pair; cost grows ~N².
    tl.fromTo('.part-a', { opacity: 0 }, { opacity: 1, duration: 0.3 }, 'converter-tangle').fromTo(
      '.node',
      { opacity: 0, y: rise },
      { opacity: 1, y: 0, duration: 0.5, stagger: 0.1 },
      'converter-tangle',
    );
    const tangle = at('converter-tangle', 'converter for nearly');
    draw('.tangle-line', tangle, 0.08).fromTo(
      '.tangle-mark',
      { opacity: 0 },
      { opacity: 1, duration: 0.3, stagger: 0.08 },
      tangle + 0.3,
    );
    tl.fromTo('.pair-head', { opacity: 0 }, { opacity: 1, duration: 0.4 }, tangle)
      .fromTo(
        '.pair-n2',
        { opacity: 0 },
        { opacity: 1, duration: 0.4 },
        at('converter-tangle', 'square'),
      )
      .fromTo(
        '.pair-copy',
        { opacity: 0 },
        { opacity: 1, duration: 0.4 },
        at('converter-tangle', 'every boundary'),
      )
      .fromTo(
        '.mark-flash',
        { opacity: 0 },
        { opacity: 1, duration: 0.25, yoyo: true, repeat: 3 },
        at('converter-tangle', 'every boundary'),
      );

    // arrow-bus — the tangle fades; one hub, one adapter per component.
    tl.to(['.tangle-line', '.tangle-mark'], { opacity: 0, duration: 0.6 }, 'arrow-bus')
      .fromTo(
        '.hub',
        { opacity: 0, scale: reducedMotion ? 1 : 0.6, transformOrigin: '50% 50%' },
        { opacity: 1, scale: 1, duration: 0.6, ease: 'back.out(1.7)' },
        'arrow-bus+=0.3',
      )
      .to('.pair', { opacity: 0.45, duration: 0.4 }, 'arrow-bus+=0.3');
    draw('.pair-strike', 'arrow-bus+=0.3');
    const once = at('arrow-bus', 'converts to Arrow once');
    draw('.spoke-line', once, 0.12)
      .fromTo(
        '.spoke-mark',
        { opacity: 0 },
        { opacity: 1, duration: 0.3, stagger: 0.12 },
        once + 0.3,
      )
      .fromTo('.via-arrow', { opacity: 0 }, { opacity: 1, duration: 0.5 }, once + 0.3);

    // pivot-columns — a row-wise table; cells fly into column buffers.
    tl.to('.part-a', { opacity: 0, duration: 0.4 }, 'pivot-columns').fromTo(
      ['.part-b', '.title-rows', '.table-head'],
      { opacity: 0 },
      { opacity: 1, duration: 0.5 },
      'pivot-columns+=0.3',
    );
    tl.fromTo(
      '.record',
      { opacity: 0 },
      { opacity: 1, duration: 0.4, stagger: 0.15 },
      at('pivot-columns', 'stored row by row'),
    );
    const pivot = at('pivot-columns', 'Arrow pivots');
    tl.to(['.record', '.table-head', '.title-rows'], { opacity: 0, duration: 0.4 }, pivot).fromTo(
      ['.title-cols', '.buf-label'],
      { opacity: 0 },
      { opacity: 1, duration: 0.5 },
      pivot + 0.3,
    );
    ROWS.forEach((_, r) =>
      COLS.forEach((_, c) => {
        tl.to(
          `.cell-${r}-${c}`,
          {
            x: bufX(r) - tableX(c),
            y: bufY(c) - tableY(r),
            duration: 0.9,
            ease: 'power2.inOut',
          },
          pivot + 0.1 + c * 0.15,
        );
      }),
    );
    tl.fromTo(
      '.buf-outline',
      { opacity: 0 },
      { opacity: 1, duration: 0.4 },
      at('pivot-columns', 'contiguous buffer'),
    );
    const validity = at('pivot-columns', 'validity bitmap');
    tl.fromTo(
      ['.validity', '.head-validity'],
      { opacity: 0 },
      { opacity: 1, duration: 0.4, stagger: 0.04 },
      validity,
    ).fromTo('.null-mark', { opacity: 0 }, { opacity: 1, duration: 0.4 }, validity + 0.6);

    // show-offsets — strings become one byte buffer + an offsets array.
    tl.to('.cell-name', { opacity: 0, duration: 0.4 }, 'show-offsets')
      .fromTo(
        '.byte',
        { opacity: 0 },
        { opacity: 1, duration: 0.2, stagger: 0.04 },
        'show-offsets+=0.2',
      )
      .fromTo(
        ['.offset', '.offsets-label'],
        { opacity: 0 },
        { opacity: 1, duration: 0.3, stagger: 0.1 },
        at('show-offsets', 'offsets array'),
      );
    draw('.offset-ptr', at('show-offsets', 'offsets array') + 0.3, 0.1);
    tl.fromTo(
      '.lang-note',
      { opacity: 0 },
      { opacity: 1, duration: 0.5 },
      at('show-offsets', 'C plus plus'),
    );

    // zero-copy — SIMD over a tight buffer; hand-off by pointer, not copy.
    tl.fromTo(
      '.simd',
      { opacity: 0 },
      { opacity: 1, duration: 0.4 },
      at('zero-copy', 'vectorized'),
    );
    const handoff = at('zero-copy', 'hand a batch');
    tl.to('.lang-note', { opacity: 0, duration: 0.3 }, handoff)
      .fromTo('.handoff', { opacity: 0 }, { opacity: 1, duration: 0.4 }, handoff)
      .fromTo(
        '.handoff-batch',
        { x: 0 },
        { x: 54, duration: 0.9, ease: 'power1.inOut' },
        handoff + 0.3,
      );

    // flight-adbc — same batches over the network.
    tl.to('.part-b', { opacity: 0, duration: 0.4 }, 'flight-adbc').fromTo(
      '.part-c, .flight',
      { opacity: 0 },
      { opacity: 1, duration: 0.5 },
      'flight-adbc+=0.3',
    );
    const travel = (targets: string, dx: number, pos: number) =>
      tl.fromTo(
        targets,
        { opacity: 0, x: reducedMotion ? 0 : -dx },
        { opacity: 1, x: 0, duration: reducedMotion ? 0.3 : 1.2, stagger: 0.3, ease: 'none' },
        pos,
      );
    travel('.flight-packet', 60, at('flight-adbc', 'send Arrow batches'));
    const adbc = at('flight-adbc', 'ADBC');
    tl.fromTo('.adbc', { opacity: 0 }, { opacity: 1, duration: 0.5 }, adbc);
    travel('.adbc-packet', -60, adbc + 0.4);
    tl.fromTo(
      '.no-rows',
      { opacity: 0 },
      { opacity: 1, duration: 0.5 },
      at('flight-adbc', 'never have to become rows'),
    );

    // usb-port — back to the hub: any component that speaks Arrow plugs in.
    tl.to('.part-c', { opacity: 0, duration: 0.4 }, 'usb-port')
      .to('.part-a', { opacity: 1, duration: 0.5 }, 'usb-port+=0.3')
      .to(['.pair', '.via-arrow'], { opacity: 0, duration: 0.3 }, 'usb-port')
      .fromTo('.usb-note', { opacity: 0 }, { opacity: 1, duration: 0.5 }, 'usb-port+=0.5');
    const swap = at('usb-port', 'swappable');
    tl.to('.node-0', { opacity: 0, y: reducedMotion ? 0 : -12, duration: 0.5 }, swap).fromTo(
      '.node-swap',
      { opacity: 0, y: reducedMotion ? 0 : -12 },
      { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' },
      swap + 0.4,
    );
  });

  const nodeBox = (label: string, x: number, y: number) => (
    <>
      <rect
        x={x - NODE.w / 2}
        y={y - NODE.h / 2}
        width={NODE.w}
        height={NODE.h}
        rx={5}
        fill="var(--tm-surface)"
        stroke="var(--tm-muted)"
        strokeWidth={1.25}
      />
      <text
        x={x}
        y={y}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={12}
        fontWeight={600}
        fill="var(--tm-text)"
      >
        {label}
      </text>
    </>
  );
  const marker = (x: number, y: number, flash: boolean, color: string) => (
    <g>
      <rect
        x={x - 3.5}
        y={y - 3.5}
        width={7}
        height={7}
        rx={1.5}
        fill="var(--tm-bg)"
        stroke={color}
        strokeWidth={1.25}
      />
      {flash && (
        <rect
          className="mark-flash"
          x={x - 3.5}
          y={y - 3.5}
          width={7}
          height={7}
          rx={1.5}
          fill="var(--tm-accent)"
          opacity={0}
        />
      )}
    </g>
  );
  const valueCell = (x: number, y: number, text: string | null, extra = '') => (
    <g key={extra} className={extra}>
      <rect
        x={x}
        y={y}
        width={CELL.w}
        height={CELL.h}
        rx={3}
        fill="var(--tm-surface)"
        stroke="var(--tm-border)"
      />
      <text
        x={x + CELL.w / 2}
        y={y + CELL.h / 2}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={12}
        fontStyle={text === null ? 'italic' : undefined}
        fill={text === null ? 'var(--tm-muted)' : 'var(--tm-text)'}
      >
        {text ?? 'null'}
      </text>
    </g>
  );
  const nameRow = BUF.y[1];

  return (
    <svg
      ref={ref}
      viewBox="0 0 320 180"
      role="img"
      aria-label={`Five components — ${SWAP_LABEL}, Parquet, pandas, a Java app and an ML library — each connect by a single line to a central Apache Arrow hub, instead of ten pairwise converters. Arrow stores a table as column buffers: values plus a validity bitmap for nulls, and for strings a byte buffer plus an offsets array. Like a USB port, any component that speaks Arrow can be swapped in.`}
    >
      {/* Part A — ring of components */}
      <g className="part-a" aria-hidden="true">
        {PAIRS.map(([a, b]) => (
          <line
            key={`l${a.label}${b.label}`}
            className="tangle-line"
            x1={a.x}
            y1={a.y}
            x2={b.x}
            y2={b.y}
            pathLength={1}
            strokeDasharray="1 1"
            stroke="var(--tm-muted)"
            strokeOpacity={0.7}
            strokeWidth={1.25}
          />
        ))}
        {PAIRS.map(([a, b]) => (
          <g key={`m${a.label}${b.label}`} className="tangle-mark">
            {marker((a.x + b.x) / 2, (a.y + b.y) / 2, true, 'var(--tm-muted)')}
          </g>
        ))}
        {NODES.map((n, i) => (
          <line
            key={`s${i}`}
            className="spoke-line"
            x1={RING.cx}
            y1={RING.cy}
            x2={n.x}
            y2={n.y}
            pathLength={1}
            strokeDasharray="1 1"
            stroke={ARROW_COLOR}
            strokeWidth={2}
          />
        ))}
        {NODES.map((n, i) => (
          <g key={`sm${i}`} className="spoke-mark">
            {marker(
              RING.cx + (n.x - RING.cx) * 0.62,
              RING.cy + (n.y - RING.cy) * 0.62,
              false,
              ARROW_COLOR,
            )}
          </g>
        ))}
        <g className="hub">
          <rect
            x={RING.cx - 30}
            y={RING.cy - 11}
            width={60}
            height={22}
            rx={4}
            fill="var(--tm-bg)"
          />
          <LayerBlock
            layer={LAYER.memory}
            x={RING.cx - 30}
            y={RING.cy - 11}
            width={60}
            height={22}
            text="Arrow"
          />
        </g>
        {NODES.map((n, i) => (
          <g key={n.label} className={`node node-${i}`}>
            {nodeBox(n.label, n.x, n.y)}
          </g>
        ))}
        <g className="node-swap">{nodeBox(SWAP_LABEL, TOP_NODE.x, TOP_NODE.y)}</g>

        <g fontSize={12} fill="var(--tm-muted)">
          <g className="pair">
            <text className="pair-head" x={PANEL_X} y={44}>
              Pairwise
            </text>
            <g className="pair-head">
              <text x={PANEL_X} y={64} fontSize={15} fontWeight={700} fill="var(--tm-text)">
                10 converters
              </text>
              <line
                className="pair-strike"
                x1={PANEL_X - 2}
                x2={PANEL_X + 106}
                y1={59}
                y2={59}
                pathLength={1}
                strokeDasharray="1 1"
                stroke="var(--tm-text)"
                strokeWidth={1.5}
              />
            </g>
            <text className="pair-n2" x={PANEL_X} y={82}>
              grows ~ N²
            </text>
            <text className="pair-copy" x={PANEL_X} y={98}>
              a copy per hop
            </text>
          </g>
          <g className="via-arrow">
            <text x={PANEL_X} y={124}>
              Via Arrow
            </text>
            <text x={PANEL_X} y={144} fontSize={15} fontWeight={700} fill="var(--tm-text)">
              5 adapters
            </text>
            <text x={PANEL_X} y={162}>
              grows ~ N
            </text>
          </g>
          <g className="usb-note">
            <text x={PANEL_X} y={72}>
              Arrow is the
            </text>
            <text x={PANEL_X} y={94} fontSize={17} fontWeight={700} fill="var(--tm-text)">
              USB port
            </text>
            <text x={PANEL_X} y={114}>
              of data systems:
            </text>
            <text x={PANEL_X} y={130}>
              swap any part
            </text>
          </g>
        </g>
      </g>

      {/* Part B — record batch: rows pivot into column buffers */}
      <g className="part-b" aria-hidden="true" fontSize={12}>
        <text
          className="title-rows"
          x={8}
          y={14}
          fontSize={13}
          fontWeight={700}
          fill="var(--tm-text)"
        >
          A table, stored row by row
        </text>
        <text
          className="title-cols"
          x={8}
          y={14}
          fontSize={13}
          fontWeight={700}
          fill="var(--tm-text)"
        >
          Arrow: one buffer per column
        </text>

        <g className="table-head" fontWeight={600} fill="var(--tm-muted)">
          {COLS.map((c, i) => (
            <text key={c} x={tableX(i) + CELL.w / 2} y={TABLE.headY + 9} textAnchor="middle">
              {c}
            </text>
          ))}
        </g>
        {ROWS.map((_, r) => (
          <g key={r} className="record">
            <rect
              x={TABLE.x - 4}
              y={tableY(r) - 2}
              width={CELL.pitch * 2 + CELL.w + 8}
              height={CELL.h + 4}
              rx={6}
              fill="none"
              stroke="var(--tm-accent)"
              strokeWidth={1.25}
            />
            <text
              x={TABLE.x - 10}
              y={tableY(r) + CELL.h / 2}
              textAnchor="end"
              dominantBaseline="central"
              fill="var(--tm-muted)"
            >
              row {r + 1}
            </text>
          </g>
        ))}

        <g className="buf-label" fontWeight={700} fill="var(--tm-text)">
          {COLS.map((c, i) => (
            <text key={c} x={10} y={bufY(i) + CELL.h / 2} dominantBaseline="central">
              {c}
            </text>
          ))}
        </g>
        <g fill="var(--tm-muted)" fontSize={11}>
          <text className="head-validity" x={BUF.validityX} y={26}>
            validity
          </text>
          <text className="buf-label" x={BUF.x} y={26}>
            values
          </text>
          <text
            className="offsets-label"
            x={BUF.validityX}
            y={OFFSETS.y + OFFSETS.h / 2}
            dominantBaseline="central"
          >
            offsets
          </text>
        </g>

        {COLS.map((c, i) => (
          <rect
            key={c}
            className="buf-outline"
            x={BUF.x - 3}
            y={bufY(i) - 3}
            width={CELL.pitch * 2 + CELL.w + 6}
            height={CELL.h + 6}
            rx={5}
            fill={ARROW_COLOR}
            fillOpacity={TINT_OPACITY}
            stroke={ARROW_COLOR}
            strokeWidth={1.5}
          />
        ))}

        {COLS.map((c, i) =>
          ROWS.map((row, r) => {
            const valid = row[i] !== null;
            return (
              <g key={`${c}${r}`} className="validity">
                <rect
                  x={BUF.validityX + r * BUF.bitPitch}
                  y={bufY(i)}
                  width={BUF.bitW}
                  height={CELL.h}
                  rx={2}
                  fill={valid ? ARROW_COLOR : 'var(--tm-surface)'}
                  fillOpacity={valid ? TINT_OPACITY * 2 : 1}
                  stroke={valid ? ARROW_COLOR : 'var(--tm-text)'}
                  strokeDasharray={valid ? undefined : '2 1.5'}
                />
                <text
                  x={BUF.validityX + r * BUF.bitPitch + BUF.bitW / 2}
                  y={bufY(i) + CELL.h / 2}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={11}
                  fontFamily="ui-monospace, monospace"
                  fontWeight={valid ? 400 : 700}
                  fill="var(--tm-text)"
                >
                  {valid ? 1 : 0}
                </text>
              </g>
            );
          }),
        )}

        {ROWS.map((row, r) =>
          row.map((v, c) =>
            valueCell(tableX(c), tableY(r), v, `cell-${r}-${c}${c === 1 ? ' cell-name' : ''}`),
          ),
        )}
        {ROWS.map((row, r) =>
          row[2] === null ? (
            <rect
              key={r}
              className="null-mark"
              x={bufX(r) - 1.5}
              y={BUF.y[2] - 1.5}
              width={CELL.w + 3}
              height={CELL.h + 3}
              rx={4}
              fill="none"
              stroke="var(--tm-text)"
              strokeDasharray="3 2"
            />
          ) : null,
        )}

        {/* name → bytes + offsets */}
        {NAME_BYTES.flatMap((word, w) =>
          [...word].map((ch, k) => {
            const x = BUF.x + ((OFFSET_VALUES[w] ?? 0) + k) * BYTE_W;
            return (
              <g key={`${w}${k}`} className="byte">
                <rect
                  x={x}
                  y={nameRow}
                  width={BYTE_W}
                  height={CELL.h}
                  fill={w % 2 ? 'var(--tm-surface)' : ARROW_COLOR}
                  fillOpacity={w % 2 ? 1 : TINT_OPACITY * 1.5}
                  stroke="var(--tm-border)"
                  strokeWidth={0.75}
                />
                <text
                  x={x + BYTE_W / 2}
                  y={nameRow + CELL.h / 2}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={11}
                  fontFamily="ui-monospace, monospace"
                  fill="var(--tm-text)"
                >
                  {ch}
                </text>
              </g>
            );
          }),
        )}
        {OFFSET_VALUES.map((o, i) => {
          const x = BUF.x + i * OFFSETS.pitch;
          return (
            <g key={i}>
              <line
                className="offset-ptr"
                x1={x + OFFSETS.w / 2}
                y1={OFFSETS.y + OFFSETS.h}
                x2={BUF.x + o * BYTE_W}
                y2={nameRow - 1}
                pathLength={1}
                strokeDasharray="1 1"
                stroke="var(--tm-muted)"
                strokeWidth={1}
              />
              <g className="offset">
                <rect
                  x={x}
                  y={OFFSETS.y}
                  width={OFFSETS.w}
                  height={OFFSETS.h}
                  rx={2}
                  fill="var(--tm-surface)"
                  stroke="var(--tm-muted)"
                />
                <text
                  x={x + OFFSETS.w / 2}
                  y={OFFSETS.y + OFFSETS.h / 2}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={11}
                  fontFamily="ui-monospace, monospace"
                  fill="var(--tm-text)"
                >
                  {o}
                </text>
              </g>
            </g>
          );
        })}

        <text className="lang-note" x={160} y={162} textAnchor="middle" fill="var(--tm-muted)">
          C++ · Rust · Java · Python read the same bytes
        </text>

        <g className="simd">
          <rect
            x={BUF.x - 6}
            y={BUF.y[2] - 6}
            width={CELL.pitch * 2 + CELL.w + 12}
            height={CELL.h + 12}
            rx={7}
            fill="none"
            stroke="var(--tm-accent)"
            strokeWidth={2}
          />
          <text
            x={BUF.x + CELL.pitch * 2 + CELL.w + 12}
            y={BUF.y[2] + CELL.h / 2}
            dominantBaseline="central"
            fontWeight={700}
            fill="var(--tm-text)"
          >
            SIMD
          </text>
          <text
            x={BUF.x + CELL.pitch * 2 + CELL.w + 12}
            y={BUF.y[2] + CELL.h / 2 + 14}
            dominantBaseline="central"
            fontSize={11}
            fill="var(--tm-muted)"
          >
            all at once
          </text>
        </g>

        <g className="handoff">
          {[
            { label: 'C++ engine', x: 20 },
            { label: 'Python', x: 210 },
          ].map(({ label, x }) => (
            <g key={label}>
              <rect
                x={x}
                y={146}
                width={90}
                height={22}
                rx={5}
                fill="var(--tm-surface)"
                stroke="var(--tm-muted)"
                strokeWidth={1.25}
              />
              <text
                x={x + 45}
                y={157}
                textAnchor="middle"
                dominantBaseline="central"
                fontWeight={600}
                fill="var(--tm-text)"
              >
                {label}
              </text>
            </g>
          ))}
          <line x1={114} x2={204} y1={157} y2={157} stroke="var(--tm-muted)" strokeWidth={1.25} />
          <path d="M204 157 l-6 -4 v8 z" fill="var(--tm-muted)" />
          <g className="handoff-batch">
            <BatchIcon x={120} y={150} size={14} />
          </g>
          <text x={159} y={176} textAnchor="middle" fontSize={11} fill="var(--tm-muted)">
            same buffers, 0 copies
          </text>
        </g>
      </g>

      {/* Part C — Arrow over the network */}
      <g className="part-c" aria-hidden="true" fontSize={12}>
        <text className="flight" x={8} y={14} fontSize={13} fontWeight={700} fill="var(--tm-text)">
          Arrow over the network
        </text>
        {[
          {
            cls: 'flight',
            y: 34,
            left: 'Process A',
            right: 'Process B',
            proto: 'Arrow Flight · Flight SQL',
          },
          { cls: 'adbc', y: 98, left: 'App', right: 'Database', proto: 'ADBC' },
        ].map(({ cls, y, left, right, proto }) => (
          <g key={cls} className={cls}>
            {[
              { label: left, x: 16 },
              { label: right, x: 224 },
            ].map(({ label, x }) => (
              <g key={label}>
                <rect
                  x={x}
                  y={y}
                  width={80}
                  height={26}
                  rx={5}
                  fill="var(--tm-surface)"
                  stroke="var(--tm-muted)"
                  strokeWidth={1.25}
                />
                <text
                  x={x + 40}
                  y={y + 13}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontWeight={600}
                  fill="var(--tm-text)"
                >
                  {label}
                </text>
              </g>
            ))}
            <line
              x1={100}
              x2={220}
              y1={y + 13}
              y2={y + 13}
              stroke={ARROW_COLOR}
              strokeWidth={1.5}
              strokeDasharray="4 3"
            />
            <text x={160} y={y + 42} textAnchor="middle" fontWeight={600} fill="var(--tm-text)">
              {proto}
            </text>
          </g>
        ))}
        {[0, 1, 2].map((i) => (
          <g key={`f${i}`} className="flight-packet">
            <BatchIcon x={196 - i * 34} y={40} size={14} />
          </g>
        ))}
        {[0, 1, 2].map((i) => (
          <g key={`a${i}`} className="adbc-packet">
            <BatchIcon x={114 + i * 34} y={104} size={14} />
          </g>
        ))}
        <text className="no-rows" x={160} y={166} textAnchor="middle" fill="var(--tm-muted)">
          vs. JDBC / ODBC: results converted to rows
        </text>
      </g>
    </svg>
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
