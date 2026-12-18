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
