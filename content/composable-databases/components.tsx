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
// ---------------------------------------------------------------------------
// Scene 3 — analytical-storage
// ---------------------------------------------------------------------------

const STORAGE = LAYER.storage.color;
const BUCKET_TOP = 128;
const FILE = { y: 133, w: 20, h: 22 };
/** Centers of the data files already in the bucket, and of the two a later commit adds. */
const OLD_FILES = [38, 64, 90, 116, 142, 168] as const;
const NEW_FILES = [232, 258] as const;
/** Which old file the row-group zoom opens up. */
const ZOOM_FILE = 2 as const;
const ZOOM = { x: 50, y: 6, w: 240, h: 112 };
const CHUNK = { x0: 134, pitch: 62, w: 56, h: 24, y: [42, 72] as const };
/** min–max stats per row group (rows) × column (id, price). Query: price > 50 skips group 1. */
const STATS = [
  ['1–500', '3–41'],
  ['501–999', '52–97'],
] as const;

interface MetaNode {
  cls: string;
  label: string;
  cx: number;
  cy: number;
  w: number;
}
const META_H = 18;
const S1: MetaNode = { cls: 's1', label: 'snapshot 1', cx: 103, cy: 46, w: 66 };
const L1: MetaNode = { cls: 'l1', label: 'manifest list', cx: 103, cy: 72, w: 80 };
const MA: MetaNode = { cls: 'ma', label: 'manifest', cx: 64, cy: 98, w: 60 };
const MB: MetaNode = { cls: 'mb', label: 'manifest', cx: 142, cy: 98, w: 60 };
const S2: MetaNode = { cls: 's2', label: 'snapshot 2', cx: 220, cy: 46, w: 66 };
const L2: MetaNode = { cls: 'l2', label: 'manifest list', cx: 220, cy: 72, w: 80 };
const MC: MetaNode = { cls: 'mc', label: 'manifest', cx: 245, cy: 98, w: 60 };
const META_NODES = [S1, L1, MA, MB, S2, L2, MC];

type Pt = readonly [number, number];
const bottom = (n: MetaNode): Pt => [n.cx, n.cy + META_H / 2];
const top = (n: MetaNode): Pt => [n.cx, n.cy - META_H / 2];
const fileTop = (cx: number): Pt => [cx, FILE.y];
/** Tree edges, grouped by when they are drawn (className). */
const META_EDGES: readonly (readonly [string, Pt, Pt])[] = [
  ['edge-sl', bottom(S1), top(L1)],
  ['edge-lm old-edge', bottom(L1), top(MA)],
  ['edge-lm old-edge', bottom(L1), top(MB)],
  ...OLD_FILES.slice(0, 3).map((f) => ['edge-mf', bottom(MA), fileTop(f)] as const),
  ...OLD_FILES.slice(3).map((f) => ['edge-mf', bottom(MB), fileTop(f)] as const),
  ...NEW_FILES.map((f) => ['edge-c1', bottom(MC), fileTop(f)] as const),
  ['edge-c2', bottom(L2), top(MA)],
  ['edge-c2', bottom(L2), top(MB)],
  ['edge-c2', bottom(L2), top(MC)],
  ['edge-c3', bottom(S2), top(L2)],
];

/** Catalog pointer: pivots at the catalog's bottom edge, swings from snapshot 1 to 2. */
const CATALOG = { cx: 160, y: 4, w: 70, h: 18 };
const PIVOT: Pt = [CATALOG.cx, CATALOG.y + CATALOG.h];
const PTR_LEN = 56;
const angleTo = ([x, y]: Pt) => (Math.atan2(y - PIVOT[1], x - PIVOT[0]) * 180) / Math.PI;
const ENGINES = [
  { label: 'Spark', x: 8, y: 4 },
  { label: 'Trino', x: 8, y: 28 },
  { label: 'Flink', x: 256, y: 4 },
  { label: 'DuckDB', x: 256, y: 28 },
];
const ENGINE = { w: 58, h: 18 };

function ParquetFile({ cx, className }: { cx: number; className?: string }) {
  const x = cx - FILE.w / 2;
  return (
    <g className={className}>
      <rect
        x={x}
        y={FILE.y}
        width={FILE.w}
        height={FILE.h}
        rx={2}
        fill={STORAGE}
        fillOpacity={TINT_OPACITY}
        stroke={STORAGE}
        strokeWidth={1.25}
      />
      {[3, 8.25, 13.5].map((dx) => (
        <rect
          key={dx}
          x={x + dx}
          y={FILE.y + 3}
          width={3.5}
          height={FILE.h - 6}
          rx={1}
          fill={STORAGE}
        />
      ))}
    </g>
  );
}

export function AnalyticalStorageAnimation() {
  const ref = useSceneTimeline<SVGSVGElement>((tl, segments, { reducedMotion }) => {
    const at = (seg: string, phrase: string) => phraseTime(segments, seg, phrase);
    const show = (targets: string | string[], pos: string | number, stagger = 0) =>
      tl.fromTo(targets, { opacity: 0 }, { opacity: 1, duration: 0.4, stagger }, pos);
    const hide = (targets: string | string[], pos: string | number) =>
      tl.to(targets, { opacity: 0, duration: 0.4 }, pos);
    const draw = (targets: string, pos: string | number, stagger = 0.05) =>
      tl.fromTo(
        targets,
        { strokeDashoffset: 1 },
        { strokeDashoffset: 0, duration: 0.5, stagger, ease: 'power1.inOut' },
        pos,
      );
    const drop = (targets: string, pos: number | string) =>
      tl.fromTo(
        targets,
        { opacity: 0, y: reducedMotion ? 0 : -40 },
        { opacity: 1, y: 0, duration: 0.5, stagger: 0.12, ease: 'power2.in' },
        pos,
      );

    // object-storage — the bucket; its strengths, then its limits.
    tl.fromTo(
      '.bucket',
      { opacity: 0, y: reducedMotion ? 0 : 10 },
      { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out' },
      'object-storage',
    );
    show('.os-pro', at('object-storage', 'cheap'));
    show('.os-con', at('object-storage', 'immutable'));

    // parquet-files — columnar files drop into the bucket.
    hide(['.os-pro', '.os-con'], 'parquet-files');
    drop('.old-file', 'parquet-files+=0.2');
    show('.parquet-note', at('parquet-files', 'columnar'));

    // row-group-stats — zoom into one file: row groups × column chunks with min/max.
    hide('.parquet-note', 'row-group-stats');
    show(['.zoom-mark', '.zoom'], 'row-group-stats+=0.2');
    show('.stat', at('row-group-stats', 'statistics'), 0.1);
    const check = at('row-group-stats', 'A reader can check');
    show(['.query', '.check-mark'], check);
    const skip = at('row-group-stats', 'skip whole chunks');
    tl.to('.rg-0', { opacity: 0.3, duration: 0.5 }, skip);
    show('.skip', skip + 0.2);
    draw('.skip-line', skip + 0.2);
    show('.newer', at('row-group-stats', 'Newer formats'));

    // not-a-table — just a pile: no atomic commit, schema evolution, or snapshots.
    hide(['.zoom', '.zoom-mark'], 'not-a-table');
    show(['.pile', '.pile-head'], 'not-a-table+=0.3');
    show('.gap-0', at('not-a-table', 'no atomic commit'));
    drop('.half-file', at('not-a-table', 'half a write'));
    show('.half-note', at('not-a-table', 'half a write') + 0.4);
    show('.gap-1', at('not-a-table', 'evolve the schema'));
    show('.gap-2', at('not-a-table', 'no snapshot'));

    // metadata-tree — snapshot → manifest list → manifests → data files.
    hide(['.pile', '.pile-head', '.gap', '.half-file', '.half-note'], 'metadata-tree');
    show('.format-note', at('metadata-tree', 'Apache Iceberg'));
    show('.s1', at('metadata-tree', 'A snapshot'));
    const list = at('metadata-tree', 'a manifest list');
    draw('.edge-sl', list);
    show('.l1', list + 0.3);
    const manifests = at('metadata-tree', 'manifests, which');
    draw('.edge-lm', manifests);
    show(['.ma', '.mb'], manifests + 0.3, 0.1);
    draw('.edge-mf', at('metadata-tree', 'list the data files'), 0.06);

    // pointer-swap — catalog points at snapshot 1; a commit writes new files + metadata,
    // then one atomic pointer swap publishes snapshot 2.
    hide('.format-note', 'pointer-swap');
    const ptrFrom = angleTo(top(S1));
    const ptrTo = angleTo(top(S2));
    const origin = `${PIVOT[0]} ${PIVOT[1]}`;
    const catalog = at('pointer-swap', 'A catalog');
    show('.catalog', catalog);
    tl.fromTo(
      '.ptr',
      { opacity: 0, rotation: ptrFrom, svgOrigin: origin },
      { opacity: 1, rotation: ptrFrom, svgOrigin: origin, duration: 0.4 },
      catalog + 0.3,
    );
    const commit = at('pointer-swap', 'To commit');
    drop('.new-file', commit);
    draw('.edge-c1', commit + 0.6);
    show('.mc', commit + 0.6);
    draw('.edge-c2', commit + 1.0);
    show('.l2', commit + 1.0);
    draw('.edge-c3', commit + 1.4);
    show('.s2', commit + 1.4);
    const swap = at('pointer-swap', 'then swaps');
    tl.to(
      '.ptr',
      {
        rotation: ptrTo,
        svgOrigin: origin,
        duration: reducedMotion ? 0.3 : 1,
        ease: reducedMotion ? 'none' : 'back.out(1.4)',
      },
      swap,
    ).to(['.s1', '.l1', '.edge-sl', '.old-edge'], { opacity: 0.5, duration: 0.4 }, swap + 0.8);
    show('.gain-0', at('pointer-swap', 'ACID'));
    const travel = at('pointer-swap', 'time travel');
    show('.gain-1', travel);
    tl.to('.s1', { opacity: 1, duration: 0.3, yoyo: true, repeat: 1 }, travel);
    show('.gain-2', at('pointer-swap', 'schema evolution'));

    // open-storage — many engines share one table through the catalog; nobody owns it.
    hide('.gain', 'open-storage');
    const engines = at('open-storage', 'Several different engines');
    show('.engine', engines, 0.15);
    draw('.engine-line', engines + 0.2, 0.15);
    const owns = at('open-storage', 'none of them owns');
    hide('.bucket-label', owns);
    show('.open-label', owns + 0.3);
  });

  const metaBox = (n: MetaNode) => (
    <g key={n.cls} className={n.cls}>
      <rect
        x={n.cx - n.w / 2}
        y={n.cy - META_H / 2}
        width={n.w}
        height={META_H}
        rx={4}
        fill="var(--tm-surface)"
        stroke="var(--tm-muted)"
        strokeWidth={1.25}
      />
      <rect
        x={n.cx - n.w / 2}
        y={n.cy - META_H / 2}
        width={3}
        height={META_H}
        rx={1.5}
        fill={STORAGE}
      />
      <text
        x={n.cx + 1.5}
        y={n.cy}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={11}
        fontWeight={600}
        fill="var(--tm-text)"
      >
        {n.label}
      </text>
    </g>
  );
  const zoomX = OLD_FILES[ZOOM_FILE] - FILE.w / 2;
  const chunkX = (c: number) => CHUNK.x0 + c * CHUNK.pitch;
  const rowY = (r: number) => CHUNK.y[r as 0 | 1];

  return (
    <svg
      ref={ref}
      viewBox="0 0 320 180"
      role="img"
      aria-label="Analytical storage kit. At the bottom, an object storage bucket (S3, GCS) holds Parquet files: columnar and compressed, split into row groups whose column chunks keep min–max statistics so readers can skip chunks. A pile of files is not a table, so an Iceberg-style table format adds a metadata tree above them: snapshot, manifest list, manifests, data files. A catalog points to the current snapshot; a commit writes new files and metadata, then atomically swaps the catalog pointer from snapshot 1 to snapshot 2, giving ACID commits, time travel and schema evolution. Engines such as Spark, Trino, Flink and DuckDB all read and write the same open table."
    >
      <g aria-hidden="true" fontSize={12}>
        {/* Object storage bucket */}
        <g className="bucket">
          <path
            d={`M12 ${BUCKET_TOP} H308 L300 176 H20 Z`}
            fill={STORAGE}
            fillOpacity={TINT_OPACITY * 0.6}
            stroke={STORAGE}
            strokeWidth={1.5}
            strokeLinejoin="round"
          />
          <line
            x1={10}
            x2={310}
            y1={BUCKET_TOP}
            y2={BUCKET_TOP}
            stroke={STORAGE}
            strokeWidth={3}
            strokeLinecap="round"
          />
          <text
            className="bucket-label"
            x={160}
            y={171}
            textAnchor="middle"
            fontWeight={600}
            fill="var(--tm-text)"
          >
            Object storage · S3, GCS
          </text>
          <text
            className="open-label"
            x={160}
            y={171}
            textAnchor="middle"
            fontWeight={600}
            fill="var(--tm-text)"
          >
            One open table · any engine · no owner
          </text>
        </g>
        <g textAnchor="middle" fontSize={13}>
          <text className="os-pro" x={160} y={70} fill="var(--tm-text)">
            ✓ cheap · durable · effectively unlimited
          </text>
          <text className="os-con" x={160} y={94} fill="var(--tm-text)">
            ✗ immutable objects · high latency
          </text>
        </g>

        {/* Parquet files */}
        {OLD_FILES.map((cx) => (
          <ParquetFile key={cx} cx={cx} className="old-file" />
        ))}
        <text className="parquet-note" x={160} y={116} textAnchor="middle" fill="var(--tm-text)">
          <tspan fontWeight={700}>Apache Parquet</tspan>
          <tspan fill="var(--tm-muted)"> · columnar · compressed</tspan>
        </text>

        {/* Zoom into one file: row groups × column chunks with min–max stats */}
        <g className="zoom-mark">
          <rect
            x={zoomX - 2.5}
            y={FILE.y - 2.5}
            width={FILE.w + 5}
            height={FILE.h + 5}
            rx={3}
            fill="none"
            stroke="var(--tm-accent)"
            strokeWidth={1.5}
          />
          {(
            [
              [zoomX, ZOOM.x],
              [zoomX + FILE.w, ZOOM.x + ZOOM.w],
            ] as const
          ).map(([fx, px]) => (
            <line
              key={px}
              x1={fx}
              y1={FILE.y - 2.5}
              x2={px}
              y2={ZOOM.y + ZOOM.h}
              stroke="var(--tm-accent)"
              strokeOpacity={0.6}
              strokeDasharray="3 2"
            />
          ))}
        </g>
        <g className="zoom">
          <rect
            x={ZOOM.x}
            y={ZOOM.y}
            width={ZOOM.w}
            height={ZOOM.h}
            rx={6}
            fill="var(--tm-surface)"
            stroke="var(--tm-border)"
            strokeWidth={1.25}
          />
          <text x={60} y={22} fontWeight={700} fill="var(--tm-text)">
            data-{ZOOM_FILE + 1}.parquet
          </text>
          <g className="query">
            <text
              x={280}
              y={22}
              textAnchor="end"
              fontSize={11}
              fontFamily="ui-monospace, monospace"
              fontWeight={700}
              fill="var(--tm-accent)"
            >
              WHERE price &gt; 50
            </text>
          </g>
          <g fontSize={11} fontWeight={600} fill="var(--tm-muted)">
            <text className="stat" x={60} y={36}>
              min–max
            </text>
            {['id', 'price'].map((c, i) => (
              <text key={c} x={chunkX(i) + CHUNK.w / 2} y={36} textAnchor="middle">
                {c}
              </text>
            ))}
          </g>
          {STATS.map((row, r) => (
            <g key={r} className={`rg-${r}`}>
              <text
                x={60}
                y={rowY(r) + CHUNK.h / 2}
                dominantBaseline="central"
                fontSize={11}
                fill="var(--tm-text)"
              >
                row group {r + 1}
              </text>
              {row.map((v, c) => (
                <g key={c}>
                  <rect
                    x={chunkX(c)}
                    y={rowY(r)}
                    width={CHUNK.w}
                    height={CHUNK.h}
                    rx={3}
                    fill={STORAGE}
                    fillOpacity={TINT_OPACITY}
                    stroke={STORAGE}
                    strokeWidth={1.25}
                  />
                  <text
                    className="stat"
                    x={chunkX(c) + CHUNK.w / 2}
                    y={rowY(r) + CHUNK.h / 2}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={11}
                    fontFamily="ui-monospace, monospace"
                    fill="var(--tm-text)"
                  >
                    {v}
                  </text>
                </g>
              ))}
            </g>
          ))}
          <rect
            className="check-mark"
            x={chunkX(1) - 3}
            y={rowY(0) - 3}
            width={CHUNK.w + 6}
            height={CHUNK.h + 6}
            rx={5}
            fill="none"
            stroke="var(--tm-accent)"
            strokeWidth={2}
          />
          <line
            className="skip-line"
            x1={chunkX(0) - 2}
            x2={chunkX(1) + CHUNK.w + 2}
            y1={rowY(0) + CHUNK.h / 2}
            y2={rowY(0) + CHUNK.h / 2}
            pathLength={1}
            strokeDasharray="1 1"
            stroke="var(--tm-text)"
            strokeWidth={1.5}
          />
          <text
            className="skip"
            x={chunkX(1) + CHUNK.w + 8}
            y={rowY(0) + CHUNK.h / 2}
            dominantBaseline="central"
            fontSize={11}
            fontWeight={700}
            fill="var(--tm-text)"
          >
            skip
          </text>
          <text
            className="newer"
            x={170}
            y={110}
            textAnchor="middle"
            fontSize={11}
            fill="var(--tm-muted)"
          >
            newer formats: Lance · Vortex
          </text>
        </g>

        {/* Not a table */}
        <rect
          className="pile"
          x={OLD_FILES[0] - FILE.w / 2 - 6}
          y={FILE.y - 4}
          width={OLD_FILES[5] - OLD_FILES[0] + FILE.w + 12}
          height={FILE.h + 8}
          rx={6}
          fill="none"
          stroke="var(--tm-text)"
          strokeDasharray="4 3"
        />
        <text
          className="pile-head"
          x={160}
          y={28}
          textAnchor="middle"
          fontSize={13}
          fontWeight={700}
          fill="var(--tm-text)"
        >
          A pile of files isn’t a table
        </text>
        <g fontSize={13} fill="var(--tm-text)">
          {['✗ no atomic commit', '✗ no schema evolution', '✗ no snapshots'].map((t, i) => (
            <text key={t} className={`gap gap-${i}`} x={104} y={54 + i * 22}>
              {t}
            </text>
          ))}
        </g>
        <ParquetFile cx={NEW_FILES[0]} className="half-file" />
        <g className="half-file">
          <rect
            x={NEW_FILES[1] - FILE.w / 2}
            y={FILE.y}
            width={FILE.w}
            height={FILE.h}
            rx={2}
            fill="none"
            stroke="var(--tm-muted)"
            strokeDasharray="3 2"
          />
          <text
            x={NEW_FILES[1]}
            y={FILE.y + FILE.h / 2}
            textAnchor="middle"
            dominantBaseline="central"
            fill="var(--tm-muted)"
          >
            ?
          </text>
        </g>
        <text
          className="half-note"
          x={245}
          y={124}
          textAnchor="middle"
          fontSize={11}
          fill="var(--tm-muted)"
        >
          half a write
        </text>

        {/* Table format: metadata tree, catalog pointer, commit */}
        <g fontSize={11} textAnchor="end" className="format-note">
          <text x={312} y={14} fontSize={12} fontWeight={700} fill="var(--tm-text)">
            Table format
          </text>
          <text x={312} y={28} fill="var(--tm-muted)">
            Iceberg · Delta Lake · Hudi
          </text>
        </g>
        {META_EDGES.map(([cls, [x1, y1], [x2, y2]], i) => (
          <line
            key={i}
            className={cls}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            pathLength={1}
            strokeDasharray="1 1"
            stroke="var(--tm-muted)"
            strokeWidth={1}
          />
        ))}
        {NEW_FILES.map((cx) => (
          <ParquetFile key={cx} cx={cx} className="new-file" />
        ))}
        {META_NODES.map(metaBox)}

        <g className="catalog">
          <rect
            x={CATALOG.cx - CATALOG.w / 2}
            y={CATALOG.y}
            width={CATALOG.w}
            height={CATALOG.h}
            rx={4}
            fill="var(--tm-surface)"
            stroke="var(--tm-accent)"
            strokeWidth={1.5}
          />
          <text
            x={CATALOG.cx}
            y={CATALOG.y + CATALOG.h / 2}
            textAnchor="middle"
            dominantBaseline="central"
            fontWeight={700}
            fill="var(--tm-text)"
          >
            catalog
          </text>
        </g>
        <g className="ptr">
          <line
            x1={PIVOT[0]}
            y1={PIVOT[1]}
            x2={PIVOT[0] + PTR_LEN - 6}
            y2={PIVOT[1]}
            stroke="var(--tm-accent)"
            strokeWidth={2}
            strokeLinecap="round"
          />
          <path d={`M${PIVOT[0] + PTR_LEN} ${PIVOT[1]} l-8 -4.5 v9 z`} fill="var(--tm-accent)" />
          <circle cx={PIVOT[0]} cy={PIVOT[1]} r={2.5} fill="var(--tm-accent)" />
        </g>
        <g fill="var(--tm-text)">
          <text className="gain gain-0" x={8} y={14}>
            ✓ ACID commits
          </text>
          <text className="gain gain-1" x={8} y={29}>
            ✓ time travel
          </text>
          <text className="gain gain-2" x={312} y={14} textAnchor="end">
            ✓ schema evolution
          </text>
        </g>

        {/* Many engines, one table */}
        {ENGINES.map(({ label, x, y }) => {
          const left = x < CATALOG.cx;
          const ex = left ? x + ENGINE.w : x;
          const cx = left ? CATALOG.cx - CATALOG.w / 2 : CATALOG.cx + CATALOG.w / 2;
          return (
            <g key={label}>
              <line
                className="engine-line"
                x1={ex}
                y1={y + ENGINE.h / 2}
                x2={cx}
                y2={CATALOG.y + CATALOG.h / 2}
                pathLength={1}
                strokeDasharray="1 1"
                stroke={LAYER.execution.color}
                strokeWidth={1.25}
              />
              <LayerBlock
                className="engine"
                layer={LAYER.execution}
                x={x}
                y={y}
                width={ENGINE.w}
                height={ENGINE.h}
                text={label}
                fontSize={11}
              />
            </g>
          );
        })}
      </g>
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Scene 4 — transactional-storage
// ---------------------------------------------------------------------------

const REPL = LAYER.replication.color;
const MONO_FONT = 'ui-monospace, monospace';
const KEY = { w: 26, h: 16, pitch: 28 };
/** Disk rows of the LSM tree (top y); row contents start at ROW_X. */
const ROW_X = 40;
const ROW_Y = { wal: 98, l0: 122, l1: 146 } as const;
const rowX = (i: number) => ROW_X + i * KEY.pitch;
const MEMTABLE = { x: 150, y: 24, w: 156, h: 46 };
const MEM_Y = 47;
const memX = (i: number) => MEMTABLE.x + 10 + i * 30;
/** The incoming write, top-left in the memory zone. */
const PUT = { x: 40, y: 40, w: 50 };
const l0NewX = (i: number) => 154 + i * KEY.pitch;
const OLTP_OPS = ['get k5', 'put k7', 'get k2'] as const;
const OP = { x: 16, y0: 46, pitch: 26, w: 56, h: 18 };
const KV_BLOCK = { x: 150, y: 60, w: 154, h: 22 };

/** Row → key encoding example. */
const KEY_PARTS = [
  { text: '/users', sub: 'table', x: 16, w: 56 },
  { text: '/pk', sub: 'index', x: 76, w: 44 },
  { text: '/42', sub: 'primary key', x: 124, w: 56 },
] as const;
const KEY_Y = 20;
const VALUE = { x: 204, w: 104 };

/** Key-space bar: drawn at its final (top) position; sits BAR_DROP lower before the split. */
const BAR = { x: 8, y: 12, w: 304, h: 20 };
const BAR_DROP = 88;
const TABLE_SEGS = [
  { label: 'orders', from: 0, to: 0.3 },
  { label: 'users · email', from: 0.3, to: 0.62 },
  { label: 'users · pk', from: 0.62, to: 1 },
] as const;
const segX = (f: number) => BAR.x + f * BAR.w;
const RANGE_GAP = 6;
const joinedW = BAR.w / 3;
const splitW = (BAR.w - 2 * RANGE_GAP) / 3;
const joinedX = (i: number) => BAR.x + i * joinedW;
const splitX = (i: number) => BAR.x + i * (splitW + RANGE_GAP);
const RANGES = [0, 1, 2] as const;

/** Raft: three nodes, each holding a replica of every range; range r's leader is node r. */
const RAFT_NODE = { y: 58, w: 96, h: 116 };
const nodeX = (n: number) => 8 + n * 104;
const TILE = { dx: 6, w: 84, h: 18, y0: 78, pitch: 22 };
const tileY = (r: number) => TILE.y0 + r * TILE.pitch;
const LOG_CELL = { dx: 22, pitch: 11, w: 9, h: 10 };
/** x of log cell `j` in node `n`'s tile (any range). */
const cellX = (n: number, j: number) => nodeX(n) + TILE.dx + LOG_CELL.dx + j * LOG_CELL.pitch;
const cellY = (r: number) => tileY(r) + 4;
const NEW_LOG_CELL = 3;
const ENGINE_Y = 148;
const RAFT_NODES = [0, 1, 2] as const;

function KeyChip({
  x,
  y,
  label,
  deleted = false,
  className,
}: {
  x: number;
  y: number;
  label: string;
  /** Tombstone: dashed, struck through (a delete marker). */
  deleted?: boolean;
  className?: string;
}) {
  return (
    <g className={className}>
      <rect
        x={x}
        y={y}
        width={KEY.w}
        height={KEY.h}
        rx={3}
        fill={deleted ? 'var(--tm-surface)' : STORAGE}
        fillOpacity={deleted ? 1 : TINT_OPACITY}
        stroke={STORAGE}
        strokeWidth={1.25}
        strokeDasharray={deleted ? '3 2' : undefined}
      />
      <text
        x={x + KEY.w / 2}
        y={y + KEY.h / 2}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={11}
        fontFamily={MONO_FONT}
        fill="var(--tm-text)"
      >
        {label}
      </text>
      {deleted && (
        <line
          x1={x + 4}
          x2={x + KEY.w - 4}
          y1={y + KEY.h / 2}
          y2={y + KEY.h / 2}
          stroke="var(--tm-text)"
          strokeWidth={1.25}
        />
      )}
    </g>
  );
}

/** Dashed-free outline around a run of key chips: one sorted, immutable file. */
function SstFrame({ x, y, n, className }: { x: number; y: number; n: number; className: string }) {
  return (
    <rect
      className={className}
      x={x - 4}
      y={y - 3}
      width={(n - 1) * KEY.pitch + KEY.w + 8}
      height={KEY.h + 6}
      rx={4}
      fill="none"
      stroke="var(--tm-muted)"
      strokeWidth={1.25}
    />
  );
}

export function TransactionalStorageAnimation() {
  const ref = useSceneTimeline<SVGSVGElement>((tl, segments, { reducedMotion }) => {
    const at = (seg: string, phrase: string) => phraseTime(segments, seg, phrase);
    const show = (targets: string | string[], pos: string | number, stagger = 0) =>
      tl.fromTo(targets, { opacity: 0 }, { opacity: 1, duration: 0.4, stagger }, pos);
    const hide = (targets: string | string[], pos: string | number) =>
      tl.to(targets, { opacity: 0, duration: 0.4 }, pos);
    /** Move a chip by (dx, dy) relative to where it is drawn. */
    const move = (target: string, dx: number, dy: number, pos: number | string, duration = 0.9) =>
      tl.to(target, { x: dx, y: dy, duration, ease: 'power2.inOut' }, pos);

    // oltp-needs — point reads/writes hit an embeddable, ordered key-value engine.
    show('.oltp-head', 'oltp-needs');
    show('.op', 'oltp-needs+=0.3', 0.15);
    show('.oltp-yes', at('oltp-needs', 'fast point reads'));
    show('.oltp-no', at('oltp-needs', 'not big scans'));
    const kv = at('oltp-needs', 'The standard building block');
    show('.kv-block', kv);
    tl.fromTo(
      '.op-line',
      { strokeDashoffset: 1 },
      { strokeDashoffset: 0, duration: 0.5, stagger: 0.1 },
      kv + 0.3,
    );
    show(['.kv-keys', '.kv-note'], at('oltp-needs', 'ordered key-value engine'), 0.1);

    // wal-memtable — RocksDB / Pebble LSM: a write is appended to the WAL and
    // inserted (in sorted position) into the memtable.
    hide('.oltp', 'wal-memtable');
    show('.lsm', 'wal-memtable+=0.3');
    const write = at('wal-memtable', 'Watch a write arrive');
    tl.fromTo(
      '.put',
      { opacity: 0, x: reducedMotion ? 0 : -24 },
      { opacity: 1, x: 0, duration: 0.5 },
      write,
    );
    const wal = at('wal-memtable', 'appended to a write-ahead log');
    tl.fromTo(
      '.wal-new',
      { opacity: 0, x: PUT.x - rowX(3), y: PUT.y - ROW_Y.wal },
      { opacity: 1, x: 0, y: 0, duration: 0.9, ease: 'power2.inOut' },
      wal,
    );
    const mem = at('wal-memtable', 'inserted into');
    tl.fromTo('.mem-k8', { x: 0, y: 0 }, { x: 30, duration: 0.5 }, mem);
    tl.fromTo(
      '.mem-k7',
      { opacity: 0, x: PUT.x - memX(2), y: PUT.y - MEM_Y },
      { opacity: 1, x: 0, y: 0, duration: 0.9, ease: 'power2.inOut' },
      mem + 0.3,
    );
    hide('.put', mem + 1);

    // flush-sstable — the full memtable becomes a sorted, immutable L0 file; the WAL
    // it protected is no longer needed.
    show('.mem-full', 'flush-sstable');
    const flush = at('flush-sstable', 'flushed to disk');
    const toL0 = ROW_Y.l0 - MEM_Y;
    tl.fromTo(['.mem-k2', '.mem-k5'], { x: 0, y: 0 }, { x: 0, y: 0, duration: 0.01 }, 0);
    move('.mem-k2', l0NewX(0) - memX(0), toL0, flush);
    move('.mem-k5', l0NewX(1) - memX(1), toL0, flush + 0.08);
    move('.mem-k7', l0NewX(2) - memX(2), toL0, flush + 0.16);
    move('.mem-k8', l0NewX(3) - memX(2), toL0, flush + 0.24);
    hide('.mem-full', flush + 0.4);
    show(['.sst-new', '.flush-note'], flush + 1);
    hide('.wal-chip', flush + 1.2);

    // compaction — L0 files merge into one larger sorted L1 file; the overwritten k5
    // and the deleted k8 (value + tombstone) are dropped.
    hide(['.flush-note', '.sst-old', '.sst-new'], 'compaction');
    const compact = at('compaction', 'compaction merges');
    const toL1 = ROW_Y.l1 - MEM_Y;
    const dy = ROW_Y.l1 - ROW_Y.l0;
    tl.fromTo(['.old-k1', '.old-k5', '.old-k8'], { x: 0, y: 0 }, { x: 0, duration: 0.01 }, 0);
    move('.old-k1', 0, dy, compact);
    move('.mem-k2', rowX(1) - memX(0), toL1, compact + 0.08);
    move('.old-k5', rowX(2) - rowX(1), dy, compact + 0.16);
    move('.mem-k5', rowX(2) - memX(1), toL1, compact + 0.16);
    move('.mem-k7', rowX(3) - memX(2), toL1, compact + 0.24);
    move('.old-k8', rowX(4) - rowX(2), dy, compact + 0.32);
    move('.mem-k8', rowX(4) - memX(2), toL1, compact + 0.32);
    const drop = Math.max(at('compaction', 'dropping overwritten'), compact + 1.3);
    hide('.dropped', drop);
    show('.drop-note', drop + 0.2);
    show('.sst-l1', drop + 0.4);
    show('.btree-note', at('compaction', 'If you prefer B-trees'));

    // rows-as-keys — /table/index/pk → row; each table and index is a key range.
    hide('.lsm', 'rows-as-keys');
    const key = at('rows-as-keys', 'A key is the table');
    show('.key-part', key + 0.2, 0.35);
    show('.key-sub', key + 0.4, 0.35);
    show(['.key-arrow', '.key-value', '.value-sub'], at('rows-as-keys', 'The value is the row'));
    const ranges = at('rows-as-keys', 'every SQL table');
    tl.fromTo(
      '.keybar',
      { opacity: 0, y: BAR_DROP },
      { opacity: 1, y: BAR_DROP, duration: 0.4 },
      ranges,
    );
    show('.table-seg', ranges + 0.4, 0.25);
    show(['.key-mark', '.keyspace-note'], ranges + 1);

    // split-ranges — the key space moves up and breaks into three ranges.
    hide(
      ['.key-part', '.key-sub', '.key-arrow', '.key-value', '.value-sub', '.keyspace-note'],
      'split-ranges',
    );
    hide(['.key-mark', '.table-seg'], 'split-ranges');
    tl.to('.keybar', { y: 0, duration: 0.8, ease: 'power2.inOut' }, 'split-ranges+=0.3');
    RANGES.forEach((i) =>
      tl.fromTo(
        `.range-${i}`,
        { attr: { x: joinedX(i), width: joinedW } },
        { attr: { x: splitX(i), width: splitW }, duration: 0.6, ease: 'power2.out' },
        'split-ranges+=1.1',
      ),
    );
    tl.fromTo('.range-repl', { opacity: 0 }, { opacity: 1, duration: 0.6 }, 'split-ranges+=1.1');
    hide('.bar-stor', 'split-ranges+=1.1');
    show('.range-label', 'split-ranges+=1.5', 0.15);

    // raft-replicate — every node holds every range; one leader per range appends a log
    // entry, followers copy it, and each node's KV engine applies the log.
    show('.node', 'raft-replicate', 0.15);
    show('.raft-libs', at('raft-replicate', 'Raft library'));
    show(['.lead-mark', '.legend'], at('raft-replicate', 'Each range has a leader'), 0.15);
    const append = at('raft-replicate', 'appends entries');
    show('.lead-new', append, 0.15);
    const copy = at('raft-replicate', 'followers that copy');
    if (!reducedMotion) {
      RANGES.forEach((r) =>
        RAFT_NODES.filter((n) => n !== r).forEach((n) => {
          const dot = `.fly-${r}-${n}`;
          tl.fromTo(dot, { opacity: 0, x: 0 }, { opacity: 1, duration: 0.15 }, copy)
            .to(
              dot,
              { x: cellX(n, NEW_LOG_CELL) - cellX(r, NEW_LOG_CELL), duration: 0.8 },
              copy + 0.15,
            )
            .to(dot, { opacity: 0, duration: 0.15 }, copy + 0.95);
        }),
      );
    }
    show('.fol-new', copy + 0.9);
    const apply = at('raft-replicate', 'The key-value engine on every node');
    show('.new-fill', apply + 0.4);
    tl.fromTo(
      '.engine-glow',
      { opacity: 0 },
      { opacity: 1, duration: 0.4, yoyo: true, repeat: 1 },
      apply + 0.4,
    );

    // kv-plus-raft — the takeaway equation replaces the key bar.
    hide('.keybar', 'kv-plus-raft');
    show('.equation', 'kv-plus-raft+=0.3', 0.25);
  });

  const tileX = (n: number) => nodeX(n) + TILE.dx;

  return (
    <svg
      ref={ref}
      viewBox="0 0 320 180"
      role="img"
      aria-label="Transactional storage kit. OLTP needs fast point reads and writes, served by an embeddable, ordered key-value engine. In an LSM engine such as RocksDB or Pebble, a write is appended to a write-ahead log and inserted into a sorted in-memory memtable; a full memtable is flushed to disk as a sorted, immutable L0 file, and compaction merges files into larger sorted levels, dropping overwritten and deleted keys (B-tree alternatives: LMDB, WiredTiger). Rows map to keys of the form /table/index/primary-key with the row as value, so every table and index is a key range. The key space is split into three ranges; each range is replicated on three nodes by Raft (etcd raft, raft-rs, openraft): a leader appends log entries, followers copy them, and every node's key-value engine applies the log. Final frame: KV engine plus Raft equals distributed, consistent storage, above three nodes each holding replicas r1 to r3 with one leader per range."
    >
      <g aria-hidden="true" fontSize={12}>
        {/* oltp-needs */}
        <g className="oltp">
          <text
            className="oltp-head"
            x={160}
            y={22}
            textAnchor="middle"
            fontSize={13}
            fontWeight={700}
            fill="var(--tm-text)"
          >
            Transactional workload (OLTP)
          </text>
          {OLTP_OPS.map((op, i) => {
            const y = OP.y0 + i * OP.pitch;
            return (
              <g key={op}>
                <line
                  className="op-line"
                  x1={OP.x + OP.w}
                  y1={y + OP.h / 2}
                  x2={KV_BLOCK.x}
                  y2={KV_BLOCK.y + KV_BLOCK.h / 2}
                  pathLength={1}
                  strokeDasharray="1 1"
                  stroke="var(--tm-muted)"
                  strokeWidth={1.25}
                />
                <g className="op">
                  <rect
                    x={OP.x}
                    y={y}
                    width={OP.w}
                    height={OP.h}
                    rx={4}
                    fill="var(--tm-surface)"
                    stroke="var(--tm-muted)"
                    strokeWidth={1.25}
                  />
                  <text
                    x={OP.x + OP.w / 2}
                    y={y + OP.h / 2}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={11}
                    fontFamily={MONO_FONT}
                    fill="var(--tm-text)"
                  >
                    {op}
                  </text>
                </g>
              </g>
            );
          })}
          <LayerBlock
            className="kv-block"
            layer={LAYER.storage}
            x={KV_BLOCK.x}
            y={KV_BLOCK.y}
            width={KV_BLOCK.w}
            height={KV_BLOCK.h}
            text="Ordered KV engine"
          />
          <g className="kv-keys">
            {['k1', 'k2', 'k5', 'k7', 'k9'].map((k, i) => (
              <KeyChip key={k} x={KV_BLOCK.x + i * KEY.pitch} y={90} label={k} />
            ))}
          </g>
          <text className="kv-note" x={KV_BLOCK.x} y={122} fontSize={11} fill="var(--tm-muted)">
            embeddable · keys kept sorted
          </text>
          <text className="oltp-yes" x={OP.x} y={146} fill="var(--tm-text)">
            ✓ fast point reads &amp; writes
          </text>
          <text className="oltp-no" x={OP.x} y={164} fill="var(--tm-muted)">
            ✗ not big scans
          </text>
        </g>

        {/* LSM tree: memory (memtable) above, disk (WAL, L0, L1) below */}
        <g className="lsm">
          <text x={8} y={14} fontWeight={700} fill="var(--tm-text)">
            RocksDB · Pebble
            <tspan fontWeight={400} fill="var(--tm-muted)">
              {' '}
              — LSM tree
            </tspan>
          </text>
          <line
            x1={8}
            x2={312}
            y1={84}
            y2={84}
            stroke="var(--tm-border)"
            strokeWidth={1.25}
            strokeDasharray="4 3"
          />
          <g fontSize={11} fill="var(--tm-muted)" textAnchor="end">
            <text x={312} y={79}>
              memory ↑
            </text>
            <text x={312} y={96}>
              disk ↓
            </text>
          </g>
          <g fontSize={11} fontWeight={700} fill="var(--tm-text)">
            {(
              [
                ['WAL', ROW_Y.wal],
                ['L0', ROW_Y.l0],
                ['L1', ROW_Y.l1],
              ] as const
            ).map(([label, y]) => (
              <text key={label} x={8} y={y + KEY.h / 2} dominantBaseline="central">
                {label}
              </text>
            ))}
          </g>
          <rect
            x={MEMTABLE.x}
            y={MEMTABLE.y}
            width={MEMTABLE.w}
            height={MEMTABLE.h}
            rx={5}
            fill="none"
            stroke={STORAGE}
            strokeWidth={1.5}
          />
          <text
            x={MEMTABLE.x + 8}
            y={MEMTABLE.y + 13}
            fontSize={11}
            fontWeight={600}
            fill="var(--tm-text)"
          >
            memtable · sorted
          </text>
          <text
            className="mem-full"
            x={MEMTABLE.x + MEMTABLE.w - 8}
            y={MEMTABLE.y + 13}
            textAnchor="end"
            fontSize={11}
            fontWeight={700}
            fill="var(--tm-accent)"
          >
            full
          </text>

          {/* WAL: arrival order (unsorted) */}
          <KeyChip className="wal-chip" x={rowX(0)} y={ROW_Y.wal} label="k5" />
          <KeyChip className="wal-chip" x={rowX(1)} y={ROW_Y.wal} label="k2" />
          <KeyChip className="wal-chip" x={rowX(2)} y={ROW_Y.wal} label="k8" deleted />
          <KeyChip className="wal-chip wal-new" x={rowX(3)} y={ROW_Y.wal} label="k7" />

          {/* L0 / L1 files */}
          <SstFrame className="sst-old" x={rowX(0)} y={ROW_Y.l0} n={3} />
          <SstFrame className="sst-new" x={l0NewX(0)} y={ROW_Y.l0} n={4} />
          <SstFrame className="sst-l1" x={rowX(0)} y={ROW_Y.l1} n={4} />
          <KeyChip className="old-k1" x={rowX(0)} y={ROW_Y.l0} label="k1" />
          <KeyChip className="old-k5 dropped" x={rowX(1)} y={ROW_Y.l0} label="k5" />
          <KeyChip className="old-k8 dropped" x={rowX(2)} y={ROW_Y.l0} label="k8" />

          {/* Memtable entries (later flushed, then compacted) */}
          <KeyChip className="mem-k2" x={memX(0)} y={MEM_Y} label="k2" />
          <KeyChip className="mem-k5" x={memX(1)} y={MEM_Y} label="k5" />
          <KeyChip className="mem-k8 dropped" x={memX(2)} y={MEM_Y} label="k8" deleted />
          <KeyChip className="mem-k7" x={memX(2)} y={MEM_Y} label="k7" />

          <g className="put">
            <rect
              x={PUT.x}
              y={PUT.y}
              width={PUT.w}
              height={KEY.h}
              rx={3}
              fill="var(--tm-surface)"
              stroke="var(--tm-accent)"
              strokeWidth={1.5}
            />
            <text
              x={PUT.x + PUT.w / 2}
              y={PUT.y + KEY.h / 2}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={11}
              fontFamily={MONO_FONT}
              fontWeight={700}
              fill="var(--tm-text)"
            >
              put k7
            </text>
          </g>

          <g fontSize={11} fill="var(--tm-muted)">
            <text className="flush-note" x={8} y={176}>
              flush → a sorted, immutable file (SSTable) in L0
            </text>
            <text
              className="drop-note"
              x={rowX(4) + 8}
              y={ROW_Y.l1 + KEY.h / 2}
              dominantBaseline="central"
            >
              dropped: old k5 · deleted k8
            </text>
            <text className="btree-note" x={8} y={176}>
              B-tree alternatives: LMDB · WiredTiger
            </text>
          </g>
        </g>

        {/* rows-as-keys: /table/index/pk → row */}
        {KEY_PARTS.map((p) => (
          <g key={p.text}>
            <g className="key-part">
              <rect
                x={p.x}
                y={KEY_Y}
                width={p.w}
                height={22}
                rx={4}
                fill={STORAGE}
                fillOpacity={TINT_OPACITY}
                stroke={STORAGE}
                strokeWidth={1.25}
              />
              <text
                x={p.x + p.w / 2}
                y={KEY_Y + 11}
                textAnchor="middle"
                dominantBaseline="central"
                fontFamily={MONO_FONT}
                fontWeight={700}
                fill="var(--tm-text)"
              >
                {p.text}
              </text>
            </g>
            <text
              className="key-sub"
              x={p.x + p.w / 2}
              y={56}
              textAnchor="middle"
              fontSize={11}
              fill="var(--tm-muted)"
            >
              {p.sub}
            </text>
          </g>
        ))}
        <text
          className="key-arrow"
          x={192}
          y={KEY_Y + 11}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={14}
          fill="var(--tm-text)"
        >
          →
        </text>
        <g className="key-value">
          <rect
            x={VALUE.x}
            y={KEY_Y}
            width={VALUE.w}
            height={22}
            rx={4}
            fill="var(--tm-surface)"
            stroke="var(--tm-muted)"
            strokeWidth={1.25}
          />
          <text
            x={VALUE.x + VALUE.w / 2}
            y={KEY_Y + 11}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={11}
            fontFamily={MONO_FONT}
            fill="var(--tm-text)"
          >
            (&apos;Ada&apos;, &apos;NL&apos;)
          </text>
        </g>
        <text
          className="value-sub"
          x={VALUE.x + VALUE.w / 2}
          y={56}
          textAnchor="middle"
          fontSize={11}
          fill="var(--tm-muted)"
        >
          row
        </text>
        <text
          className="keyspace-note"
          x={160}
          y={BAR.y + BAR_DROP + BAR.h + 20}
          textAnchor="middle"
          fontSize={11}
          fill="var(--tm-muted)"
        >
          sorted key space: each table &amp; index is one range
        </text>

        {/* Key-space bar → three ranges */}
        <g className="keybar">
          <rect
            className="bar-stor"
            x={BAR.x}
            y={BAR.y}
            width={BAR.w}
            height={BAR.h}
            fill={STORAGE}
            fillOpacity={TINT_OPACITY}
            stroke={STORAGE}
            strokeWidth={1.25}
          />
          {RANGES.map((i) => (
            <g key={i}>
              <rect
                className={`range-${i} range-repl`}
                x={joinedX(i)}
                y={BAR.y}
                width={joinedW}
                height={BAR.h}
                rx={4}
                fill="var(--tm-surface)"
                stroke={REPL}
                strokeWidth={1.5}
              />
              <rect
                className={`range-${i} range-repl`}
                x={joinedX(i)}
                y={BAR.y}
                width={joinedW}
                height={BAR.h}
                rx={4}
                fill={REPL}
                fillOpacity={TINT_OPACITY}
              />
              <text
                className="range-label"
                x={splitX(i) + splitW / 2}
                y={BAR.y + BAR.h / 2}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={11}
                fontWeight={700}
                fill="var(--tm-text)"
              >
                range r{i + 1}
              </text>
            </g>
          ))}
          {TABLE_SEGS.map((s, i) => (
            <g key={s.label} className="table-seg">
              {i > 0 && (
                <line
                  x1={segX(s.from)}
                  x2={segX(s.from)}
                  y1={BAR.y}
                  y2={BAR.y + BAR.h}
                  stroke={STORAGE}
                  strokeWidth={1.5}
                />
              )}
              <text
                x={segX((s.from + s.to) / 2)}
                y={BAR.y + BAR.h / 2}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={11}
                fontWeight={600}
                fill="var(--tm-text)"
              >
                {s.label}
              </text>
            </g>
          ))}
          <g className="key-mark">
            <path d={`M${segX(0.85) - 4} ${BAR.y - 5} h8 l-4 5 z`} fill="var(--tm-text)" />
            <text
              x={segX(0.85)}
              y={BAR.y - 8}
              textAnchor="middle"
              fontSize={11}
              fontFamily={MONO_FONT}
              fill="var(--tm-text)"
            >
              /users/pk/42
            </text>
          </g>
        </g>

        {/* Raft: three nodes, each with a replica of every range */}
        <g fontSize={11}>
          <text className="raft-libs" x={8} y={50} fill="var(--tm-muted)">
            Raft libs: etcd raft · raft-rs · openraft
          </text>
          <text className="legend" x={312} y={50} textAnchor="end" fill="var(--tm-text)">
            ★ = leader
          </text>
        </g>
        {RAFT_NODES.map((n) => (
          <g key={n}>
            <g className="node">
              <rect
                x={nodeX(n)}
                y={RAFT_NODE.y}
                width={RAFT_NODE.w}
                height={RAFT_NODE.h}
                rx={6}
                fill="none"
                stroke="var(--tm-border)"
                strokeWidth={1.25}
              />
              <text
                x={nodeX(n) + 8}
                y={RAFT_NODE.y + 13}
                fontSize={11}
                fontWeight={700}
                fill="var(--tm-muted)"
              >
                node {n + 1}
              </text>
              {RANGES.map((r) => (
                <g key={r}>
                  <rect
                    x={tileX(n)}
                    y={tileY(r)}
                    width={TILE.w}
                    height={TILE.h}
                    rx={4}
                    fill="var(--tm-surface)"
                    stroke={REPL}
                    strokeWidth={1.25}
                    strokeDasharray="3 2"
                  />
                  {r === n && (
                    <g className="lead-mark">
                      <rect
                        x={tileX(n)}
                        y={tileY(r)}
                        width={TILE.w}
                        height={TILE.h}
                        rx={4}
                        fill={REPL}
                        fillOpacity={TINT_OPACITY}
                        stroke={REPL}
                        strokeWidth={2}
                      />
                      <text
                        x={tileX(n) + TILE.w - 5}
                        y={tileY(r) + TILE.h / 2}
                        textAnchor="end"
                        dominantBaseline="central"
                        fontSize={11}
                        fill="var(--tm-text)"
                      >
                        ★
                      </text>
                    </g>
                  )}
                  <text
                    x={tileX(n) + 5}
                    y={tileY(r) + TILE.h / 2}
                    dominantBaseline="central"
                    fontSize={11}
                    fontWeight={700}
                    fill="var(--tm-text)"
                  >
                    r{r + 1}
                  </text>
                  {[0, 1, 2].map((j) => (
                    <rect
                      key={j}
                      x={cellX(n, j)}
                      y={cellY(r)}
                      width={LOG_CELL.w}
                      height={LOG_CELL.h}
                      rx={1.5}
                      fill={REPL}
                    />
                  ))}
                </g>
              ))}
              <LayerBlock
                layer={LAYER.storage}
                x={tileX(n)}
                y={ENGINE_Y}
                width={TILE.w}
                height={18}
                text="KV engine"
                fontSize={11}
              />
            </g>
            <rect
              className="engine-glow"
              x={tileX(n) - 2.5}
              y={ENGINE_Y - 2.5}
              width={TILE.w + 5}
              height={23}
              rx={5}
              fill="none"
              stroke="var(--tm-accent)"
              strokeWidth={2}
            />
            {RANGES.map((r) => (
              <g key={r}>
                {/* New (not yet applied) log entry: outline; filled once applied. */}
                <rect
                  className={r === n ? 'lead-new' : 'fol-new'}
                  x={cellX(n, NEW_LOG_CELL) + 0.6}
                  y={cellY(r) + 0.6}
                  width={LOG_CELL.w - 1.2}
                  height={LOG_CELL.h - 1.2}
                  rx={1.5}
                  fill="var(--tm-surface)"
                  stroke={REPL}
                  strokeWidth={1.2}
                />
                <rect
                  className="new-fill"
                  x={cellX(n, NEW_LOG_CELL)}
                  y={cellY(r)}
                  width={LOG_CELL.w}
                  height={LOG_CELL.h}
                  rx={1.5}
                  fill={REPL}
                />
              </g>
            ))}
          </g>
        ))}
        {/* Entries flying from each range's leader to its followers. */}
        {RANGES.map((r) =>
          RAFT_NODES.filter((n) => n !== r).map((n) => (
            <rect
              key={`${r}-${n}`}
              className={`fly-${r}-${n}`}
              x={cellX(r, NEW_LOG_CELL)}
              y={cellY(r)}
              width={LOG_CELL.w}
              height={LOG_CELL.h}
              rx={1.5}
              fill={REPL}
              opacity={0}
            />
          )),
        )}

        {/* kv-plus-raft: the takeaway */}
        <LayerBlock
          className="equation"
          layer={LAYER.storage}
          x={8}
          y={9}
          width={76}
          height={20}
          text="KV engine"
          fontSize={11}
        />
        <g fontSize={14} fontWeight={700} fill="var(--tm-text)" textAnchor="middle">
          <text className="equation" x={92} y={19} dominantBaseline="central">
            +
          </text>
          <text className="equation" x={151} y={19} dominantBaseline="central">
            =
          </text>
        </g>
        <LayerBlock
          className="equation"
          layer={LAYER.replication}
          x={100}
          y={9}
          width={42}
          height={20}
          text="Raft"
          fontSize={11}
        />
        <g className="equation">
          <text x={160} y={17} fontWeight={700} fill="var(--tm-text)">
            distributed, consistent
          </text>
          <text x={160} y={31} fontSize={11} fill="var(--tm-muted)">
            storage layer, off the shelf
          </text>
        </g>
      </g>
    </svg>
  );
}

// --- Scene 5: query-engine ---------------------------------------------------------
// One horizontal "world": the parser station (SQL → AST) at x 0–172, then the plan
// station and the engine. At optimize-pushdown the world pans left by QE_PAN, so the
// final frame holds plan + Substrait hand-off + engine. Coordinates right of the parser
// are written in final-frame screen units and shifted by `qeX`.
const QE_PAN = 170;
const qeX = (screenX: number) => QE_PAN + screenX;
const QE_SQL_COLOR = LAYER.sql.color;
const QE_OPT_COLOR = LAYER.optimizer.color;
const QE_EXEC_COLOR = LAYER.execution.color;
const QE_IFACE_COLOR = LAYER.interface.color;

const QE_SQL = [
  'SELECT city, count(*)',
  'FROM orders o',
  'JOIN users u',
  '  ON o.uid = u.id',
  'WHERE o.amt > 50',
  'GROUP BY city',
] as const;
const QE_KEYWORDS = /(SELECT|FROM|JOIN|ON|WHERE|GROUP BY)/;
const QE_CARD = { x: 6, y: 30, w: 160, h: 90, textX: 14, lineY0: 44, pitch: 14, charW: 6.6 };
/** Center of a token in the SQL card (line, column, length). */
const qeToken = (line: number, col: number, len: number): Pt => [
  QE_CARD.textX + (col + len / 2) * QE_CARD.charW,
  QE_CARD.lineY0 + line * QE_CARD.pitch,
];

interface QeAstNode {
  cls: string;
  label: string;
  cx: number;
  cy: number;
  w: number;
  /** Where the node starts: its token in the SQL text. */
  from: Pt;
}
const QE_AST_H = 16;
const QE_AST: readonly QeAstNode[] = [
  { cls: 'select', label: 'SELECT', cx: 84, cy: 40, w: 52, from: qeToken(0, 0, 6) },
  { cls: 'from', label: 'FROM', cx: 26, cy: 74, w: 42, from: qeToken(1, 0, 4) },
  { cls: 'where', label: 'WHERE', cx: 80, cy: 74, w: 48, from: qeToken(4, 0, 5) },
  { cls: 'group', label: 'GROUP BY', cx: 136, cy: 74, w: 60, from: qeToken(5, 0, 8) },
  { cls: 'join', label: 'JOIN', cx: 26, cy: 106, w: 40, from: qeToken(2, 0, 4) },
  { cls: 'orders', label: 'orders', cx: 24, cy: 136, w: 46, from: qeToken(1, 5, 6) },
  { cls: 'users', label: 'users', cx: 76, cy: 136, w: 42, from: qeToken(2, 5, 5) },
];
function qeFind<T extends { cls: string }>(nodes: readonly T[], cls: string): T {
  const n = nodes.find((x) => x.cls === cls);
  if (!n) throw new Error(`query-engine: no node ${cls}`);
  return n;
}
const qeAst = (cls: string) => qeFind(QE_AST, cls);
const QE_AST_EDGES = [
  ['select', 'from'],
  ['select', 'where'],
  ['select', 'group'],
  ['from', 'join'],
  ['join', 'orders'],
  ['join', 'users'],
] as const;

interface QePlanNode {
  cls: string;
  label: string;
  w: number;
  /** Logical-plan position (final-frame screen coords). */
  at: Pt;
  /** Position after the optimizer (if it moves). */
  opt?: Pt;
  /** AST node it grows out of. */
  ast: string;
}
const QE_PLAN_H = 18;
const QE_PLAN: readonly QePlanNode[] = [
  { cls: 'scan-o', label: 'Scan', w: 44, at: [34, 133], ast: 'orders' },
  { cls: 'scan-u', label: 'Scan', w: 44, at: [92, 133], ast: 'users' },
  { cls: 'filter', label: 'Filter', w: 48, at: [63, 77], opt: [34, 105], ast: 'where' },
  { cls: 'join', label: 'Join', w: 44, at: [63, 105], opt: [63, 77], ast: 'join' },
  { cls: 'agg', label: 'Aggregate', w: 66, at: [63, 49], ast: 'group' },
];
const QE_ROW = { r1: 49, r2: 77, r3: 105, r4: 133 } as const;
const qeTopY = (cy: number) => cy - QE_PLAN_H / 2;
const qeBotY = (cy: number) => cy + QE_PLAN_H / 2;
/** Plan edges as [x1, y1, x2, y2] (screen coords), before and after pushdown. */
const QE_EDGES_LOGICAL = [
  [63, qeBotY(QE_ROW.r1), 63, qeTopY(QE_ROW.r2)],
  [63, qeBotY(QE_ROW.r2), 63, qeTopY(QE_ROW.r3)],
  [63, qeBotY(QE_ROW.r3), 34, qeTopY(QE_ROW.r4)],
  [63, qeBotY(QE_ROW.r3), 92, qeTopY(QE_ROW.r4)],
] as const;
const QE_EDGES_OPT = [
  [63, qeBotY(QE_ROW.r1), 63, qeTopY(QE_ROW.r2)],
  [63, qeBotY(QE_ROW.r2), 34, qeTopY(QE_ROW.r3)],
  [63, qeBotY(QE_ROW.r2), 92, qeTopY(QE_ROW.r4)],
  [34, qeBotY(QE_ROW.r3), 34, qeTopY(QE_ROW.r4)],
] as const;
/** Scanned tables and their columns; `false` = pruned (nobody reads it). */
const QE_TABLES = [
  { name: 'orders', cx: 34, cols: [true, false, true, false] },
  { name: 'users', cx: 92, cols: [true, true, false, false] },
] as const;
const QE_COL = { w: 5, h: 10, gap: 2, y: 160 };

const QE_RULES = { x: 150, y: 32, w: 166, h: 140, textX: 162 };
const QE_ENGINE = { x: 150, y: 40, w: 166, h: 114 };
const QE_OPS = ['HashAgg', 'HashJoin', 'Filter', 'Scan'] as const;
const QE_OP = { x: 160, y0: 62, pitch: 22, w: 58, h: 16 };
const QE_LIBS = [
  ['DataFusion', 'Rust'],
  ['Velox', 'C++ · Meta'],
  ['DuckDB', 'embedded'],
] as const;
const QE_LIB = { x: 248, y0: 72, pitch: 28 };
const QE_LANE = { x: 227, bottom: 136, top: 60, rest: [66, 94, 122] as const };
const QE_BATCH = 12;
const QE_STREAM = [0, 1, 2] as const;
const QE_PLUG_X = 233;
const QE_HAND = { x1: 123, x2: 147, y: 98 };

/** Envelope glyph (Substrait plan), 14×10, top-left at the origin. */
function QeEnvelope() {
  return (
    <g>
      <rect
        width={14}
        height={10}
        rx={1.5}
        fill="var(--tm-surface)"
        stroke="var(--tm-text)"
        strokeWidth={1.25}
      />
      <path d="M0.8 0.8 L7 5.6 L13.2 0.8" fill="none" stroke="var(--tm-text)" strokeWidth={1.25} />
    </g>
  );
}

export function QueryEngineAnimation() {
  const ref = useSceneTimeline<SVGSVGElement>((tl, segments, { reducedMotion }) => {
    const at = (seg: string, phrase: string) => phraseTime(segments, seg, phrase);
    const segEnd = (seg: string) => {
      const s = segments.find((x) => x.id === seg);
      return s ? s.start + s.duration : 0;
    };
    /** Clamp a cue so a tween of `dur` still finishes inside its segment. */
    const within = (seg: string, t: number, dur = 0.5) => Math.min(t, segEnd(seg) - dur);
    const show = (targets: string | string[], pos: string | number, stagger = 0) =>
      tl.fromTo(targets, { opacity: 0 }, { opacity: 1, duration: 0.4, stagger }, pos);
    const hide = (targets: string | string[], pos: string | number) =>
      tl.to(targets, { opacity: 0, duration: 0.4 }, pos);

    // parse-ast — the SQL text breaks apart into a syntax tree: each AST node starts
    // on its token in the text.
    show(['.qe-a-head', '.qe-card'], 'parse-ast');
    const parse = within('parse-ast', at('parse-ast', 'turns SQL text into'), 2);
    QE_AST.forEach((n, i) => {
      tl.fromTo(
        `.qe-ast-${n.cls}`,
        { opacity: 0, x: n.from[0] - n.cx, y: n.from[1] - n.cy },
        { opacity: 1, x: 0, y: 0, duration: 0.9, ease: 'power2.inOut' },
        parse + 0.3 + i * 0.06,
      );
    });
    tl.to('.qe-sql-text', { opacity: 0.25, duration: 0.3 }, parse);
    hide('.qe-card', parse + 0.9);
    show('.qe-ast-edge', parse + 1.3);
    show('.qe-a-lib1', within('parse-ast', at('parse-ast', 'Rust sqlparser')));
    show('.qe-a-lib2', within('parse-ast', at('parse-ast', 'parsers from DuckDB')));
    const dialect = within('parse-ast', at('parse-ast', 'different dialect'), 1.4);
    show('.qe-dialect', dialect);
    tl.to('.qe-dialect-pg', { opacity: 0, duration: 0.3 }, dialect + 0.8);
    tl.fromTo('.qe-dialect-my', { opacity: 0 }, { opacity: 1, duration: 0.3 }, dialect + 0.9);

    // logical-plan — plan operators grow out of their AST nodes, in narration order.
    show('.qe-b-head', 'logical-plan');
    const cue: Record<string, string> = {
      'scan-o': 'scan',
      'scan-u': 'scan',
      filter: 'filter',
      join: 'join',
      agg: 'aggregate',
    };
    QE_PLAN.forEach((n) => {
      const src = qeAst(n.ast);
      const t = within('logical-plan', at('logical-plan', cue[n.cls] ?? 'scan'), 1.4);
      tl.fromTo(
        `.qe-plan-${n.cls}`,
        { opacity: 0, x: src.cx - qeX(n.at[0]), y: src.cy - n.at[1] },
        { opacity: 1, x: 0, y: 0, duration: 0.8, ease: 'power2.inOut' },
        t,
      );
    });
    show('.qe-table', within('logical-plan', at('logical-plan', 'scan') + 0.6, 0.9));
    show('.qe-edge-logical', within('logical-plan', at('logical-plan', 'aggregate') + 0.8));

    // optimize-pushdown — pan to plan + rules; the filter swaps below the join,
    // unread columns are pruned, join order is a cost-based choice.
    tl.fromTo(
      '.qe-world',
      { x: 0 },
      { x: -QE_PAN, duration: 1.1, ease: 'power2.inOut' },
      'optimize-pushdown',
    );
    tl.to('.qe-a', { opacity: 0, duration: 0.01 }, 'optimize-pushdown+=1.1');
    show('.qe-rules', 'optimize-pushdown+=0.8');
    show('.qe-rule-head1', at('optimize-pushdown', 'Rule-based'));
    const push = at('optimize-pushdown', 'pushing a filter');
    show('.qe-rule-push', push);
    hide('.qe-edge-logical', push);
    const filter = qeFind(QE_PLAN, 'filter');
    const join = qeFind(QE_PLAN, 'join');
    const off = (n: QePlanNode) => ({
      x: (n.opt?.[0] ?? n.at[0]) - n.at[0],
      y: (n.opt?.[1] ?? n.at[1]) - n.at[1],
    });
    // Filter goes straight down-left; the join arcs out to the right so they never overlap.
    tl.to('.qe-plan-filter', { ...off(filter), duration: 1, ease: 'power1.inOut' }, push + 0.3);
    tl.to(
      '.qe-plan-join',
      {
        keyframes: [
          { x: 37, y: off(join).y / 2, duration: 0.5, ease: 'power1.out' },
          { x: 0, y: off(join).y, duration: 0.5, ease: 'power1.in' },
        ],
      },
      push + 0.3,
    );
    show('.qe-edge-opt', push + 1.3);
    const prune = at('optimize-pushdown', 'pruning columns');
    show('.qe-rule-prune', prune);
    tl.to('.qe-pruned', { opacity: 0.2, duration: 0.5, stagger: 0.1 }, prune + 0.3);
    show('.qe-rule-head2', at('optimize-pushdown', 'cost-based choices'));
    const order = at('optimize-pushdown', 'join order');
    show('.qe-rule-join', order);
    tl.fromTo(
      '.qe-join-ring',
      { opacity: 0 },
      { opacity: 1, duration: 0.35, yoyo: true, repeat: 1 },
      order,
    );
    show('.qe-rule-libs', at('optimize-pushdown', 'Calcite and DataFusion'));
    show('.qe-rule-own', within('optimize-pushdown', at('optimize-pushdown', 'extend them')));

    // substrait — the plan is wrapped in a Substrait envelope and handed to "any engine".
    hide('.qe-rules', 'substrait');
    show(['.qe-env-frame', '.qe-env-tab'], at('substrait', 'there is Substrait'));
    show('.qe-placeholder', at('substrait', 'cross-language'));
    const hand = within('substrait', at('substrait', 'A frontend from one project'), 1.2);
    tl.fromTo(
      '.qe-hand-arrow',
      { strokeDashoffset: 1 },
      { strokeDashoffset: 0, duration: 0.5 },
      hand,
    );
    show('.qe-hand-head', hand + 0.4);
    tl.fromTo(
      '.qe-env-icon',
      { opacity: 0, x: reducedMotion ? 0 : -16 },
      { opacity: 1, x: 0, duration: 0.7, ease: 'power2.out' },
      hand,
    );

    // execute-batches — the engine replaces the placeholder; Arrow batches stream up
    // through its operators from your storage (the table provider).
    hide('.qe-placeholder', 'execute-batches');
    show('.qe-engine', 'execute-batches+=0.2');
    show(['.qe-op-3', '.qe-op-2', '.qe-op-1', '.qe-op-0'], 'execute-batches+=0.5', 0.15);
    show('.qe-op-link', 'execute-batches+=1.1');
    show('.qe-lib-0', at('execute-batches', 'Apache DataFusion'));
    show('.qe-lib-1', at('execute-batches', 'Velox'));
    show('.qe-lib-2', at('execute-batches', 'DuckDB'));
    const provider = within('execute-batches', at('execute-batches', 'plug in your own'), 0.6);
    tl.fromTo(
      '.qe-provider',
      { opacity: 0, y: reducedMotion ? 0 : 12 },
      { opacity: 1, y: 0, duration: 0.5 },
      provider,
    );
    const streamStart = at('execute-batches', 'columnar batches');
    const streamEnd = segEnd('execute-batches') - 0.5;
    const travel = 1.6;
    const period = 1.8;
    let rest = streamStart;
    if (!reducedMotion) {
      QE_STREAM.forEach((b) => {
        for (let t = streamStart + b * 0.6; t + travel <= streamEnd; t += period) {
          const el = `.qe-stream-${b}`;
          tl.fromTo(
            el,
            { y: 0 },
            { y: QE_LANE.top - QE_LANE.bottom, duration: travel, ease: 'none' },
            t,
          );
          tl.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.25 }, t);
          tl.to(el, { opacity: 0, duration: 0.25 }, t + travel - 0.25);
          rest = Math.max(rest, t + travel - 0.25);
        }
      });
    }
    show('.qe-batch-rest', Math.min(rest, streamEnd), 0.12);

    // wire-protocol — a client protocol plugs in on top; Flight SQL returns batches.
    const pg = at('wire-protocol', 'Implement the Postgres');
    tl.fromTo(
      '.qe-iface',
      { opacity: 0, y: reducedMotion ? 0 : -22 },
      { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' },
      pg,
    );
    show('.qe-plug', pg + 0.5);
    show('.qe-flight', at('wire-protocol', 'Arrow Flight SQL'));
    if (!reducedMotion) {
      const up = within('wire-protocol', at('wire-protocol', 'fast columnar'), 1.3);
      tl.fromTo('.qe-result', { opacity: 0, y: 0 }, { opacity: 1, y: 0, duration: 0.2 }, up);
      tl.to('.qe-result', { y: -40, duration: 1, ease: 'power1.in' }, up + 0.2);
      tl.to('.qe-result', { opacity: 0, duration: 0.2 }, up + 1);
    }
  });

  const engineRight = QE_ENGINE.x + QE_ENGINE.w;

  return (
    <svg
      ref={ref}
      viewBox="0 0 320 180"
      role="img"
      aria-label="Query engine pipeline. A parser (sqlparser-rs, Apache Calcite, or the DuckDB and Postgres parsers; the dialect is configuration) turns SQL text into a syntax tree. The tree becomes a logical plan: scan, filter, join, aggregate. An optimizer rewrites it: predicate pushdown moves the filter below the join onto the orders scan, projection pruning drops unread columns, and join order is a cost-based choice; Calcite and DataFusion ship these as extensible libraries. Final frame: the optimized plan (Aggregate over Join; Join over Filter over Scan orders, and Scan users) wrapped in a Substrait envelope and handed to an execution engine (DataFusion in Rust, Velox in C++, or embedded DuckDB) whose operators — Scan, Filter, HashJoin, HashAgg — process Arrow batches streaming up from your storage, plugged in as a table provider. On top, a client protocol plugs in: the Postgres wire protocol or Arrow Flight SQL."
    >
      <g className="qe-world" aria-hidden="true" fontSize={11}>
        {/* Station A: SQL parser */}
        <g className="qe-a">
          <LayerBlock
            className="qe-a-head"
            layer={LAYER.sql}
            x={6}
            y={2}
            width={82}
            height={16}
            fontSize={11}
          />
          <g className="qe-dialect">
            <text x={137} y={119} textAnchor="middle" fill="var(--tm-muted)">
              dialect
            </text>
            <rect
              x={104}
              y={128}
              width={66}
              height={16}
              rx={8}
              fill="var(--tm-surface)"
              stroke="var(--tm-muted)"
              strokeWidth={1}
            />
            {[
              ['qe-dialect-pg', 'PG ▾'],
              ['qe-dialect-my', 'MySQL ▾'],
            ].map(([cls, label]) => (
              <text
                key={cls}
                className={cls}
                x={137}
                y={136}
                textAnchor="middle"
                dominantBaseline="central"
                fontWeight={600}
                fill="var(--tm-text)"
              >
                {label}
              </text>
            ))}
          </g>
          <g className="qe-card">
            <rect
              x={QE_CARD.x}
              y={QE_CARD.y}
              width={QE_CARD.w}
              height={QE_CARD.h}
              rx={6}
              fill="var(--tm-surface)"
              stroke="var(--tm-border)"
              strokeWidth={1.25}
            />
            <text className="qe-sql-text" fontFamily={MONO_FONT} fill="var(--tm-text)">
              {QE_SQL.map((line, i) => (
                <tspan
                  key={line}
                  x={QE_CARD.textX}
                  y={QE_CARD.lineY0 + i * QE_CARD.pitch}
                  dominantBaseline="central"
                  xmlSpace="preserve"
                >
                  {line.split(QE_KEYWORDS).map((part, j) =>
                    QE_KEYWORDS.test(part) ? (
                      <tspan key={j} fontWeight={700} fill={QE_SQL_COLOR}>
                        {part}
                      </tspan>
                    ) : (
                      part
                    ),
                  )}
                </tspan>
              ))}
            </text>
          </g>
          {QE_AST_EDGES.map(([a, b]) => {
            const p = qeAst(a);
            const c = qeAst(b);
            return (
              <line
                key={`${a}-${b}`}
                className="qe-ast-edge"
                x1={p.cx}
                y1={p.cy + QE_AST_H / 2}
                x2={c.cx}
                y2={c.cy - QE_AST_H / 2}
                stroke="var(--tm-muted)"
                strokeWidth={1.25}
              />
            );
          })}
          {QE_AST.map((n) => (
            <g key={n.cls} transform={`translate(${n.cx} ${n.cy})`}>
              <g className={`qe-ast-${n.cls}`}>
                <rect
                  x={-n.w / 2}
                  y={-QE_AST_H / 2}
                  width={n.w}
                  height={QE_AST_H}
                  rx={QE_AST_H / 2}
                  fill={QE_SQL_COLOR}
                  fillOpacity={TINT_OPACITY}
                  stroke={QE_SQL_COLOR}
                  strokeWidth={1.25}
                />
                <text
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontFamily={MONO_FONT}
                  fill="var(--tm-text)"
                >
                  {n.label}
                </text>
              </g>
            </g>
          ))}
          <text className="qe-a-lib1" x={6} y={163} fill="var(--tm-muted)">
            sqlparser-rs · Apache Calcite
          </text>
          <text className="qe-a-lib2" x={6} y={176} fill="var(--tm-muted)">
            DuckDB &amp; Postgres parsers
          </text>
        </g>

        {/* Station B: logical plan + optimizer (screen coords shifted by QE_PAN) */}
        <g transform={`translate(${QE_PAN} 0)`}>
          <LayerBlock
            className="qe-b-head"
            layer={LAYER.optimizer}
            x={6}
            y={2}
            width={114}
            height={16}
            text="Plan + optimizer"
            fontSize={11}
          />
          <rect
            className="qe-env-frame"
            x={4}
            y={30}
            width={118}
            height={146}
            rx={8}
            fill="none"
            stroke="var(--tm-text)"
            strokeWidth={1.25}
            strokeDasharray="5 3"
          />
          <g className="qe-env-tab">
            <rect
              x={10}
              y={24}
              width={76}
              height={13}
              rx={4}
              fill="var(--tm-surface)"
              stroke="var(--tm-text)"
              strokeWidth={1.25}
            />
            <g transform="translate(15 27.25) scale(0.65)">
              <QeEnvelope />
            </g>
            <text x={29} y={30.5} dominantBaseline="central" fontWeight={700} fill="var(--tm-text)">
              Substrait
            </text>
          </g>
          {[
            ['qe-edge-logical', QE_EDGES_LOGICAL],
            ['qe-edge-opt', QE_EDGES_OPT],
          ].map(([cls, edges]) =>
            (edges as typeof QE_EDGES_OPT).map(([x1, y1, x2, y2]) => (
              <line
                key={`${String(cls)}-${x1}-${y1}-${x2}-${y2}`}
                className={String(cls)}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="var(--tm-muted)"
                strokeWidth={1.25}
              />
            )),
          )}
          <rect
            className="qe-join-ring"
            x={63 - 22 - 4}
            y={QE_ROW.r2 - QE_PLAN_H / 2 - 4}
            width={44 + 8}
            height={QE_PLAN_H + 8}
            rx={7}
            fill="none"
            stroke={QE_OPT_COLOR}
            strokeWidth={2}
          />
          {QE_PLAN.map((n) => (
            <g key={n.cls} transform={`translate(${n.at[0]} ${n.at[1]})`}>
              <g className={`qe-plan-${n.cls}`}>
                <rect
                  x={-n.w / 2}
                  y={-QE_PLAN_H / 2}
                  width={n.w}
                  height={QE_PLAN_H}
                  rx={4}
                  fill="var(--tm-surface)"
                />
                <rect
                  x={-n.w / 2}
                  y={-QE_PLAN_H / 2}
                  width={n.w}
                  height={QE_PLAN_H}
                  rx={4}
                  fill={QE_OPT_COLOR}
                  fillOpacity={TINT_OPACITY}
                  stroke={QE_OPT_COLOR}
                  strokeWidth={1.5}
                />
                <text
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontWeight={600}
                  fill="var(--tm-text)"
                >
                  {n.label}
                </text>
              </g>
            </g>
          ))}
          {QE_TABLES.map((t) => {
            const stripW = t.cols.length * (QE_COL.w + QE_COL.gap) - QE_COL.gap;
            return (
              <g key={t.name} className="qe-table">
                <text
                  x={t.cx}
                  y={152}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontFamily={MONO_FONT}
                  fill="var(--tm-muted)"
                >
                  {t.name}
                </text>
                {t.cols.map((keep, i) => (
                  <rect
                    key={i}
                    className={keep ? undefined : 'qe-pruned'}
                    x={t.cx - stripW / 2 + i * (QE_COL.w + QE_COL.gap)}
                    y={QE_COL.y}
                    width={QE_COL.w}
                    height={QE_COL.h}
                    rx={1}
                    fill="var(--tm-muted)"
                  />
                ))}
              </g>
            );
          })}

          {/* Optimizer rules panel (shown during optimize-pushdown only) */}
          <g className="qe-rules">
            <rect
              x={QE_RULES.x}
              y={QE_RULES.y}
              width={QE_RULES.w}
              height={QE_RULES.h}
              rx={6}
              fill={QE_OPT_COLOR}
              fillOpacity={0.08}
              stroke={QE_OPT_COLOR}
              strokeWidth={1.25}
            />
            {(
              [
                ['qe-rule-head1', 50, 'Rule-based rewrites', 'head'],
                ['qe-rule-push', 67, '✓ predicate pushdown', 'item'],
                ['qe-rule-prune', 83, '✓ projection pruning', 'item'],
                ['qe-rule-head2', 106, 'Cost-based choices', 'head'],
                ['qe-rule-join', 123, '✓ join order', 'item'],
                ['qe-rule-libs', 148, 'Calcite · DataFusion', 'note'],
                ['qe-rule-own', 162, '+ your own rules', 'note'],
              ] as const
            ).map(([cls, y, label, kind]) => (
              <text
                key={cls}
                className={cls}
                x={QE_RULES.textX}
                y={y}
                fontWeight={kind === 'head' ? 700 : 400}
                fill={kind === 'note' ? 'var(--tm-muted)' : 'var(--tm-text)'}
              >
                {label}
              </text>
            ))}
            <line
              className="qe-rule-libs"
              x1={QE_RULES.textX}
              x2={QE_RULES.x + QE_RULES.w - 12}
              y1={134}
              y2={134}
              stroke={QE_OPT_COLOR}
              strokeOpacity={0.5}
            />
          </g>

          {/* Substrait hand-off: plan → engine */}
          <line
            className="qe-hand-arrow"
            x1={QE_HAND.x1}
            y1={QE_HAND.y}
            x2={QE_HAND.x2 - 4}
            y2={QE_HAND.y}
            pathLength={1}
            strokeDasharray="1 1"
            stroke="var(--tm-text)"
            strokeWidth={1.25}
          />
          <path
            className="qe-hand-head"
            d={`M${QE_HAND.x2} ${QE_HAND.y} l-5 -3.5 v7 z`}
            fill="var(--tm-text)"
          />
          <g transform={`translate(${(QE_HAND.x1 + QE_HAND.x2) / 2 - 9} ${QE_HAND.y - 5})`}>
            <g className="qe-env-icon">
              <QeEnvelope />
            </g>
          </g>
          <g className="qe-placeholder">
            <rect
              x={QE_ENGINE.x}
              y={QE_ENGINE.y}
              width={QE_ENGINE.w}
              height={QE_ENGINE.h}
              rx={6}
              fill="none"
              stroke="var(--tm-muted)"
              strokeWidth={1.25}
              strokeDasharray="4 3"
            />
            <text
              x={QE_ENGINE.x + QE_ENGINE.w / 2}
              y={92}
              textAnchor="middle"
              fontWeight={700}
              fill="var(--tm-muted)"
            >
              any engine
            </text>
            <text
              x={QE_ENGINE.x + QE_ENGINE.w / 2}
              y={108}
              textAnchor="middle"
              fill="var(--tm-muted)"
            >
              in any language
            </text>
          </g>

          {/* Execution engine */}
          <g className="qe-engine">
            <LayerBlock
              layer={LAYER.execution}
              x={QE_ENGINE.x}
              y={QE_ENGINE.y}
              width={QE_ENGINE.w}
              height={QE_ENGINE.h}
              text={null}
            />
            <text x={QE_OP.x} y={54} fontWeight={700} fill="var(--tm-text)">
              Execution engine
            </text>
          </g>
          {QE_OPS.slice(0, -1).map((op, i) => (
            <line
              key={op}
              className="qe-op-link"
              x1={QE_OP.x + QE_OP.w / 2}
              x2={QE_OP.x + QE_OP.w / 2}
              y1={QE_OP.y0 + i * QE_OP.pitch + QE_OP.h}
              y2={QE_OP.y0 + (i + 1) * QE_OP.pitch}
              stroke={QE_EXEC_COLOR}
              strokeWidth={1.5}
            />
          ))}
          {QE_OPS.map((op, i) => (
            <g key={op} className={`qe-op-${i}`}>
              <rect
                x={QE_OP.x}
                y={QE_OP.y0 + i * QE_OP.pitch}
                width={QE_OP.w}
                height={QE_OP.h}
                rx={3}
                fill="var(--tm-surface)"
                stroke={QE_EXEC_COLOR}
                strokeWidth={1.25}
              />
              <text
                x={QE_OP.x + QE_OP.w / 2}
                y={QE_OP.y0 + i * QE_OP.pitch + QE_OP.h / 2}
                textAnchor="middle"
                dominantBaseline="central"
                fill="var(--tm-text)"
              >
                {op}
              </text>
            </g>
          ))}
          {QE_LIBS.map(([name, sub], i) => (
            <g key={name} className={`qe-lib-${i}`}>
              <text
                x={QE_LIB.x}
                y={QE_LIB.y0 + i * QE_LIB.pitch}
                fontWeight={600}
                fill="var(--tm-text)"
              >
                {name}
              </text>
              <text x={QE_LIB.x} y={QE_LIB.y0 + i * QE_LIB.pitch + 12} fill="var(--tm-muted)">
                {sub}
              </text>
            </g>
          ))}
          {QE_LANE.rest.map((y) => (
            <BatchIcon key={y} className="qe-batch-rest" x={QE_LANE.x} y={y} size={QE_BATCH} />
          ))}
          {QE_STREAM.map((b) => (
            <g key={b} className={`qe-stream-${b}`} opacity={0}>
              <BatchIcon x={QE_LANE.x} y={QE_LANE.bottom} size={QE_BATCH} />
            </g>
          ))}
          <g className="qe-result" opacity={0}>
            <BatchIcon x={QE_LANE.x} y={44} size={QE_BATCH} />
          </g>
          <g className="qe-provider">
            <LayerBlock
              layer={LAYER.storage}
              x={QE_ENGINE.x}
              y={160}
              width={QE_ENGINE.w}
              height={16}
              text="Your table provider"
              fontSize={11}
            />
          </g>

          {/* Client protocol on top */}
          <g className="qe-plug">
            <line
              x1={QE_PLUG_X}
              x2={QE_PLUG_X}
              y1={22}
              y2={25}
              stroke={QE_IFACE_COLOR}
              strokeWidth={2}
            />
            <rect x={QE_PLUG_X - 6} y={25} width={12} height={8} rx={2} fill={QE_IFACE_COLOR} />
            {[-3, 3].map((dx) => (
              <line
                key={dx}
                x1={QE_PLUG_X + dx}
                x2={QE_PLUG_X + dx}
                y1={33}
                y2={QE_ENGINE.y + 1}
                stroke={QE_IFACE_COLOR}
                strokeWidth={2}
              />
            ))}
          </g>
          <g className="qe-iface">
            <LayerBlock
              layer={LAYER.interface}
              x={QE_ENGINE.x}
              y={2}
              width={engineRight - QE_ENGINE.x}
              height={20}
              text={null}
            />
            <text
              x={QE_ENGINE.x + 11}
              y={12}
              dominantBaseline="central"
              fontWeight={600}
              fill="var(--tm-text)"
            >
              Postgres wire
            </text>
            <text
              className="qe-flight"
              x={QE_PLUG_X + 5}
              y={12}
              dominantBaseline="central"
              fontWeight={600}
              fill="var(--tm-text)"
            >
              · Flight SQL
            </text>
          </g>
        </g>
      </g>
    </svg>
  );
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
