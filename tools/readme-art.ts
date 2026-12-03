/**
 * Renders the README artwork in docs/assets/ from the game's own pixel data,
 * so the banner, fairy roster and mode cards always match what ships.
 *
 *   npx rolldown tools/readme-art.ts --format esm --platform node -o dist/readme-art.mjs
 *   node dist/readme-art.mjs
 *
 * Every file is a self-contained animated SVG (CSS keyframes, no scripts), which
 * GitHub renders inside <img> tags. Each one honours prefers-reduced-motion.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { FAIRIES, FAIRY_IDS, THEMES, type FairyId, type GameMode } from '../src/shared/game';
import { FAIRY_ART, FAIRY_FRAMES } from '../src/client/fairies/fairyArt';
import { MODE_SCENES } from '../src/client/art/icons';
import { BORDER_PALETTE, GIRL_PALETTE, HEART_ROWS, type Palette } from '../src/client/welcome/palette';
import { BORDER_ROWS, GIRL_BASE, GIRL_FRAME_PATCHES, type GirlFrame } from '../src/client/welcome/pixelMaps';
import { gridWidth, toRuns } from '../src/client/welcome/pixels';

const OUT_DIR = join(process.cwd(), 'docs', 'assets');

const INK = {
  wine: '#6e1238',
  raspberry: '#b02d66',
  pink: '#f2789f',
  blush: '#fcc4d6',
  lavender: '#8a76b8',
  plum: '#5b3a5e',
  cream: '#fffaf6',
};

const FONT = "'Segoe UI', 'Helvetica Neue', Helvetica, Arial, sans-serif";
const MONO = "ui-monospace, 'Cascadia Mono', Menlo, Consolas, monospace";

// ---------- primitives ----------

/** Pixel rows to <rect> runs at the given scale and offset. */
const sprite = (rows: readonly string[], palette: Palette, scale: number, x = 0, y = 0): string =>
  toRuns(rows, palette)
    .map(
      (run) =>
        `<rect x="${x + run.x * scale}" y="${y + run.y * scale}" width="${run.width * scale}" height="${scale}" fill="${run.color}"/>`
    )
    .join('');

const svgDoc = (width: number, height: number, title: string, style: string, body: string): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" shape-rendering="crispEdges" role="img" aria-label="${title}">
<title>${title}</title>
<style>
${style}
@media (prefers-reduced-motion: reduce) { .anim, .anim * { animation: none !important; } }
</style>
${body}
</svg>
`;

type Segment = { frame: string; ms: number };

/**
 * Turns a frame timeline into one step-end keyframe set per frame, so exactly
 * one frame group is visible at any moment.
 */
const frameTimeline = (
  prefix: string,
  segments: readonly Segment[],
  options: { delayMs: number; loop: boolean }
): string => {
  const total = segments.reduce((sum, s) => sum + s.ms, 0);
  const frames = [...new Set(segments.map((s) => s.frame))];
  return frames
    .map((frame) => {
      let elapsed = 0;
      const stops = segments.map((segment) => {
        const pct = ((elapsed / total) * 100).toFixed(3);
        elapsed += segment.ms;
        return `${pct}%{opacity:${segment.frame === frame ? 1 : 0}}`;
      });
      const end = options.loop ? '' : '100%{opacity:0}';
      const name = `${prefix}-${frame}`;
      return `.${name}{opacity:0;animation:k-${name} ${total}ms step-end ${options.delayMs}ms ${options.loop ? 'infinite' : '1 forwards'}}
@keyframes k-${name}{${stops.join('')}${end}}`;
    })
    .join('\n');
};

/** Alternates two frames every `stepMs` for `durationMs`. */
const alternate = (a: string, b: string, stepMs: number, durationMs: number): Segment[] => {
  const segments: Segment[] = [];
  let used = 0;
  let index = 0;
  while (used < durationMs) {
    const ms = Math.min(stepMs, durationMs - used);
    segments.push({ frame: index % 2 === 0 ? a : b, ms });
    used += ms;
    index += 1;
  }
  return segments;
};

/** A 4-point pixel sparkle centred on (cx, cy). */
const sparkle = (cx: number, cy: number, size: number, color: string): string => {
  const s = size;
  return `<g fill="${color}"><rect x="${cx - s / 2}" y="${cy - s * 2.5}" width="${s}" height="${s * 5}"/><rect x="${cx - s * 2.5}" y="${cy - s / 2}" width="${s * 5}" height="${s}"/><rect x="${cx - s * 1.5}" y="${cy - s * 1.5}" width="${s * 3}" height="${s * 3}" fill-opacity="0.55"/></g>`;
};

const borderStrip = (width: number, scale: number, y: number, flip: boolean): string => {
  const tile = gridWidth(BORDER_ROWS) * scale;
  const height = BORDER_ROWS.length * scale;
  // Draw the tile once and repeat it with <use>, which keeps the file small.
  const id = `border-${scale}-${y}`;
  const uses: string[] = [];
  for (let x = 0; x < width; x += tile) uses.push(`<use href="#${id}" x="${x}"/>`);
  const transform = flip ? `translate(0 ${y + height}) scale(1 -1)` : `translate(0 ${y})`;
  return `<defs><g id="${id}">${sprite(BORDER_ROWS, BORDER_PALETTE, scale)}</g></defs><g transform="${transform}">${uses.join('')}</g>`;
};

// ---------- pixel font (5x7) ----------

const GLYPHS: Record<string, readonly string[]> = {
  P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
  I: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '#####'],
  X: ['#...#', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '#...#'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
  L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
  B: ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'],
  D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  Y: ['#...#', '#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..'],
};

const textWidth = (text: string, cell: number) =>
  [...text].reduce((w, ch) => w + (ch === ' ' ? 3 : 6), -1) * cell;

/** Pixel lettering with a drop shadow and a highlight on the top row. */
const pixelText = (
  text: string,
  x: number,
  y: number,
  cell: number,
  colors: { fill: string; shadow: string; shine: string }
): string => {
  const layer = (dx: number, dy: number, color: (row: number) => string) => {
    let cursor = x;
    const rects: string[] = [];
    for (const ch of text) {
      if (ch === ' ') {
        cursor += 3 * cell;
        continue;
      }
      const glyph = GLYPHS[ch] ?? [];
      glyph.forEach((row, r) => {
        [...row].forEach((px, c) => {
          if (px === '#')
            rects.push(
              `<rect x="${cursor + c * cell + dx}" y="${y + r * cell + dy}" width="${cell}" height="${cell}" fill="${color(r)}"/>`
            );
        });
      });
      cursor += 6 * cell;
    }
    return rects.join('');
  };
  return (
    layer(cell, cell, () => colors.shadow) + layer(0, 0, (r) => (r === 0 ? colors.shine : colors.fill))
  );
};

// ---------- banner ----------

const girlFrame = (frame: GirlFrame): readonly string[] =>
  GIRL_BASE.map((row, index) => GIRL_FRAME_PATCHES[frame][index] ?? row);

const banner = (): string => {
  const W = 1200;
  const H = 420;
  const scale = 6;
  const girlW = gridWidth(GIRL_BASE) * scale;
  const girlH = GIRL_BASE.length * scale;
  const girlX = 150;
  const girlY = 66;

  const girlFrames: GirlFrame[] = ['walkA', 'walkB', 'waveA', 'waveB', 'idle'];
  const frameGroups = girlFrames
    .map((f) => `<g class="girl-${f}">${sprite(girlFrame(f), GIRL_PALETTE, scale)}</g>`)
    .join('');

  const walk = frameTimeline('girl', alternate('walkA', 'walkB', 180, 2200), { delayMs: 0, loop: false });
  const loop = frameTimeline(
    'girl',
    [...alternate('waveA', 'waveB', 230, 1900), { frame: 'idle', ms: 2800 }],
    { delayMs: 2200, loop: true }
  );

  const titleCell = 10;
  const title = 'PIXEL BLOOM';
  const titleX = 470;
  const titleY = 112;
  const subCell = 6;
  const sub = 'DAILY';
  const titleW = textWidth(title, titleCell);
  const subX = titleX + (titleW - textWidth(sub, subCell)) / 2;

  const heartScale = 4;
  const heart = (x: number, y: number) => sprite(HEART_ROWS, GIRL_PALETTE, heartScale, x, y);
  const subY = titleY + 7 * titleCell + 30;

  const sparkles = [
    [430, 96, 4, '#ffffff', 0],
    [1150, 120, 3, INK.pink, 0.6],
    [1110, 300, 4, '#cbbfe3', 1.3],
    [455, 292, 3, '#a8e3cf', 2.0],
    [105, 120, 4, '#fbe08e', 0.9],
    [370, 210, 3, '#ffffff', 1.7],
    [1160, 210, 3, '#a9c8f2', 2.5],
  ] as const;

  const style = `
${walk}
${loop}
.walk-in{animation:walk-in 2200ms linear 1 both}
@keyframes walk-in{from{transform:translateX(-330px)}to{transform:translateX(0)}}
.copy{animation:copy-in 900ms ease-out 1900ms 1 both}
@keyframes copy-in{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
.float-heart{opacity:0;animation:float-heart 4700ms ease-out 2200ms infinite}
@keyframes float-heart{0%{opacity:0;transform:translate(0,0)}8%{opacity:1}40%{opacity:0;transform:translate(14px,-70px)}100%{opacity:0}}
.twinkle{animation:twinkle 2.8s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes twinkle{0%,100%{opacity:.15;transform:scale(.6)}50%{opacity:1;transform:scale(1)}}
.shadow{animation:shadow-in 2200ms linear 1 both}
@keyframes shadow-in{from{transform:translateX(-330px)}to{transform:translateX(0)}}
@media (prefers-reduced-motion: reduce){
  .girl-walkA,.girl-walkB,.girl-waveB,.girl-idle{opacity:0}
  .girl-waveA{opacity:1}
}`;

  const body = `
<defs>
  <linearGradient id="sky" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#fff7f2"/>
    <stop offset="0.55" stop-color="#fdeef4"/>
    <stop offset="1" stop-color="#f1ecfb"/>
  </linearGradient>
  <pattern id="dots" width="24" height="24" patternUnits="userSpaceOnUse">
    <rect x="11" y="11" width="2" height="2" fill="#e8c9d6" fill-opacity="0.55"/>
  </pattern>
</defs>
<rect width="${W}" height="${H}" fill="url(#sky)"/>
<rect width="${W}" height="${H}" fill="url(#dots)"/>
${borderStrip(W, 3, 0, false)}
${borderStrip(W, 3, H - BORDER_ROWS.length * 3, true)}
<g class="anim">
  ${sparkles
    .map(
      ([x, y, s, c, d]) =>
        `<g class="twinkle" style="animation-delay:${d}s">${sparkle(x, y, s, c)}</g>`
    )
    .join('\n  ')}
  <g transform="translate(${girlX} ${girlY + girlH + 4})"><g class="shadow"><ellipse cx="${girlW / 2}" cy="0" rx="${girlW * 0.42}" ry="9" fill="#e9cbd8" fill-opacity="0.8" shape-rendering="geometricPrecision"/></g></g>
  <g transform="translate(${girlX} ${girlY})"><g class="walk-in">${frameGroups}
    <g class="float-heart" style="transform-box:fill-box">${heart(girlW - 8, 70)}</g>
  </g></g>
  <g class="copy">
    <text x="${titleX + titleW / 2}" y="${titleY - 22}" text-anchor="middle" font-family="${MONO}" font-size="22" font-weight="700" letter-spacing="6" fill="${INK.lavender}">WELCOME TO</text>
    ${pixelText(title, titleX, titleY, titleCell, { fill: INK.pink, shadow: INK.wine, shine: INK.blush })}
    ${heart(subX - 48, subY + 6)}
    ${pixelText(sub, subX, subY, subCell, { fill: INK.lavender, shadow: '#3f2f63', shine: '#cbbfe3' })}
    ${heart(subX + textWidth(sub, subCell) + 22, subY + 6)}
    <text x="${titleX + titleW / 2}" y="${subY + 92}" text-anchor="middle" font-family="${FONT}" font-size="25" font-weight="600" fill="${INK.plum}">Little blocks. Lovely victories.</text>
    <text x="${titleX + titleW / 2}" y="${subY + 124}" text-anchor="middle" font-family="${FONT}" font-size="17" fill="${INK.lavender}">A cozy pixel block puzzle that blooms inside Reddit, every day.</text>
  </g>
</g>`;

  return svgDoc(W, H, 'Pixel Bloom Daily: Haya walks into the garden and waves hello', style, body);
};

// ---------- fairy roster ----------

const CARD_TINTS: Record<FairyId, { fill: string; edge: string }> = {
  haya: { fill: '#fdeaf0', edge: '#f2a9c0' },
  kiro: { fill: '#f0eafb', edge: '#bba7e3' },
  glam: { fill: '#fff0f7', edge: '#f5a3cb' },
  darya: { fill: '#e7f5f8', edge: '#93cfdc' },
};

const fairies = (): string => {
  const cardW = 260;
  const cardH = 330;
  const gap = 26;
  const pad = 30;
  const W = pad * 2 + FAIRY_IDS.length * cardW + (FAIRY_IDS.length - 1) * gap;
  const H = cardH + pad * 2;
  const scale = 4;
  const spriteW = 36 * scale;

  const segments: Segment[] = [
    { frame: 'idle', ms: 620 },
    { frame: 'sway', ms: 620 },
    { frame: 'idle', ms: 620 },
    { frame: 'sway', ms: 620 },
    { frame: 'idle', ms: 620 },
    { frame: 'blink', ms: 170 },
    { frame: 'idle', ms: 450 },
  ];
  const style = `
${frameTimeline('fx', segments, { delayMs: 0, loop: true })}
.bob{animation:bob 1240ms ease-in-out infinite}
@keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
@media (prefers-reduced-motion: reduce){ .fx-sway,.fx-blink{opacity:0} .fx-idle{opacity:1} }`;

  const cards = FAIRY_IDS.map((id, i) => {
    const fairy = FAIRIES[id];
    const tint = CARD_TINTS[id];
    const x = pad + i * (cardW + gap);
    const delay = `animation-delay:-${i * 870}ms`;
    const frames = (['idle', 'sway', 'blink'] as const)
      .map(
        (f) =>
          `<g class="fx-${f}" style="${delay}">${sprite(FAIRY_FRAMES[id][f], FAIRY_ART[id].palette, scale)}</g>`
      )
      .join('');
    const perkW = fairy.perk.length * 8.6 + 34;
    return `<g transform="translate(${x} ${pad})">
  <rect x="1.5" y="1.5" width="${cardW - 3}" height="${cardH - 3}" rx="20" fill="${tint.fill}" stroke="${tint.edge}" stroke-width="3" shape-rendering="geometricPrecision"/>
  <text x="${cardW - 18}" y="30" text-anchor="end" font-family="${MONO}" font-size="12" font-weight="700" letter-spacing="1.5" fill="${INK.lavender}">${fairy.kind.toUpperCase()}</text>
  <ellipse cx="${cardW / 2}" cy="${20 + 52 * scale + 2}" rx="52" ry="7" fill="${tint.edge}" fill-opacity="0.45" shape-rendering="geometricPrecision"/>
  <g transform="translate(${(cardW - spriteW) / 2} 20)"><g class="bob" style="${delay}">${frames}</g></g>
  <text x="${cardW / 2}" y="${20 + 52 * scale + 38}" text-anchor="middle" font-family="${FONT}" font-size="23" font-weight="700" fill="${INK.plum}">${fairy.name}</text>
  <text x="${cardW / 2}" y="${20 + 52 * scale + 60}" text-anchor="middle" font-family="${FONT}" font-size="15" fill="${INK.lavender}">${fairy.title} · ${fairy.cost === 0 ? 'Starter' : `${fairy.cost} shards`}</text>
  <rect x="${(cardW - perkW) / 2}" y="${20 + 52 * scale + 72}" width="${perkW}" height="24" rx="12" fill="#ffffff" stroke="${tint.edge}" stroke-width="2" shape-rendering="geometricPrecision"/>
  <text x="${cardW / 2}" y="${20 + 52 * scale + 89}" text-anchor="middle" font-family="${MONO}" font-size="13" font-weight="700" fill="${INK.raspberry}">♥ ${fairy.perk}</text>
</g>`;
  }).join('\n');

  return svgDoc(W, H, 'The four fairy companions: Haya, Kiro, Glam and Darya', style, `<g class="anim">${cards}</g>`);
};

// ---------- mode cards ----------

const MODE_COPY: Record<GameMode, { title: string; blurb: string; tint: string; edge: string }> = {
  daily: { title: 'Daily', blurb: 'One shared puzzle a day', tint: '#fdf0f4', edge: '#f2a9c0' },
  stages: { title: 'Stages', blurb: 'Goal-based puzzles', tint: '#f0eafb', edge: '#bba7e3' },
  endless: { title: 'Endless', blurb: 'Chase your personal best', tint: '#eaf6f0', edge: '#93d1b6' },
};

const modes = (): string => {
  const order: GameMode[] = ['daily', 'stages', 'endless'];
  const scale = 5;
  const cardW = 48 * scale + 40;
  const gap = 34;
  const pad = 30;
  const W = pad * 2 + order.length * cardW + (order.length - 1) * gap;
  const cardH = 28 * scale + 100;
  const H = cardH + pad * 2;
  const style = `
.lift{animation:lift 3.6s ease-in-out infinite}
@keyframes lift{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}`;
  const cards = order
    .map((mode, i) => {
      const copy = MODE_COPY[mode];
      const scene = MODE_SCENES[mode];
      const x = pad + i * (cardW + gap);
      return `<g transform="translate(${x} ${pad})"><g class="lift" style="animation-delay:-${i * 1.2}s">
  <rect x="1.5" y="1.5" width="${cardW - 3}" height="${cardH - 3}" rx="18" fill="${copy.tint}" stroke="${copy.edge}" stroke-width="3" shape-rendering="geometricPrecision"/>
  <rect x="16" y="16" width="${48 * scale + 8}" height="${28 * scale + 8}" rx="6" fill="${copy.edge}" shape-rendering="geometricPrecision"/>
  ${sprite(scene.rows, scene.palette, scale, 20, 20)}
  <text x="${cardW / 2}" y="${28 * scale + 60}" text-anchor="middle" font-family="${FONT}" font-size="24" font-weight="700" fill="${INK.plum}">${copy.title}</text>
  <text x="${cardW / 2}" y="${28 * scale + 84}" text-anchor="middle" font-family="${FONT}" font-size="15" fill="${INK.lavender}">${copy.blurb}</text>
</g></g>`;
    })
    .join('\n');
  return svgDoc(W, H, 'Three ways to play: Daily, Stages and Endless', style, `<g class="anim">${cards}</g>`);
};

// ---------- core loop board ----------

const shade = (hex: string, amount: number): string => {
  const mix = (offset: number) => {
    const value = parseInt(hex.slice(offset, offset + 2), 16);
    const target = amount < 0 ? 0 : 255;
    return Math.round(value + (target - value) * Math.abs(amount))
      .toString(16)
      .padStart(2, '0');
  };
  return `#${mix(1)}${mix(3)}${mix(5)}`;
};

const board = (): string => {
  const swatches = THEMES.standard.swatches;
  const color = (i: number) => swatches[i % swatches.length] ?? '#f4a3b5';
  const cell = 44;
  const inner = 40;
  const bx = 40;
  const by = 56;
  const W = 980;
  const H = 480;
  const T = 7600; // loop length in ms

  const block = (x: number, y: number, fill: string) =>
    `<rect x="${x}" y="${y}" width="${inner}" height="${inner}" rx="4" fill="${fill}" shape-rendering="geometricPrecision"/>` +
    `<rect x="${x + 4}" y="${y + inner - 7}" width="${inner - 8}" height="4" rx="2" fill="${shade(fill, -0.18)}" shape-rendering="geometricPrecision"/>` +
    `<rect x="${x + 6}" y="${y + 5}" width="10" height="4" rx="2" fill="#ffffff" fill-opacity="0.7" shape-rendering="geometricPrecision"/>`;
  const at = (col: number, row: number) => ({ x: bx + 6 + col * cell, y: by + 6 + row * cell });

  // Static board state around the action.
  const filled: [number, number, number][] = [
    [0, 7, 0], [1, 7, 0], [2, 7, 3], [4, 7, 1], [5, 7, 1], [6, 7, 2], [7, 7, 2],
    [0, 6, 4], [1, 6, 4], [5, 6, 3], [6, 6, 0], [7, 6, 0],
    [6, 5, 2], [7, 5, 2], [7, 3, 1], [0, 2, 3], [7, 1, 4],
  ];
  const clearRow = 4;
  const rowCells = [0, 1, 2, 3, 4].map((col) => ({ col, fill: color(col + 1) }));

  // The three pieces in the tray.
  const trayX = 470;
  const pieceI = { x: trayX + 20, y: by + 40, cells: [0, 1, 2].map((c) => ({ c, r: 0 })), fill: color(2) };
  const pieceO = { x: trayX + 42, y: by + 136, cells: [{ c: 0, r: 0 }, { c: 1, r: 0 }, { c: 0, r: 1 }, { c: 1, r: 1 }], fill: color(3) };
  const pieceL = { x: trayX + 42, y: by + 250, cells: [{ c: 0, r: 0 }, { c: 0, r: 1 }, { c: 1, r: 1 }], fill: color(4) };

  const target = at(5, clearRow);
  const iDx = target.x - pieceI.x;
  const iDy = target.y - pieceI.y;
  const oTarget = at(2, 5);
  const oDx = oTarget.x - pieceO.x;
  const oDy = oTarget.y - pieceO.y;

  const pct = (ms: number) => `${((ms / T) * 100).toFixed(2)}%`;
  const pieceBlocks = (p: { cells: { c: number; r: number }[]; fill: string }) =>
    p.cells.map(({ c, r }) => block(c * cell, r * cell, p.fill)).join('');

  const style = `
.scene{animation:scene ${T}ms linear infinite}
@keyframes scene{0%{opacity:0}${pct(300)}{opacity:1}${pct(7100)}{opacity:1}100%{opacity:0}}
.move-i{animation:move-i ${T}ms cubic-bezier(.45,.05,.3,1) infinite}
@keyframes move-i{0%,${pct(700)}{transform:translate(0,0)}${pct(1600)},100%{transform:translate(${iDx}px,${iDy}px)}}
.move-o{animation:move-o ${T}ms cubic-bezier(.45,.05,.3,1) infinite}
@keyframes move-o{0%,${pct(4000)}{transform:translate(0,0)}${pct(4900)},100%{transform:translate(${oDx}px,${oDy}px)}}
.row-clear{animation:row-clear ${T}ms linear infinite}
@keyframes row-clear{0%,${pct(1900)}{opacity:1}${pct(2600)},100%{opacity:0}}
.flash{opacity:0;animation:flash ${T}ms linear infinite}
@keyframes flash{0%,${pct(1650)}{opacity:0}${pct(1800)}{opacity:.85}${pct(2000)}{opacity:.2}${pct(2150)}{opacity:.8}${pct(2600)},100%{opacity:0}}
.burst{opacity:0;animation:burst ${T}ms ease-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes burst{0%,${pct(1900)}{opacity:0;transform:scale(.3)}${pct(2300)}{opacity:1;transform:scale(1.1)}${pct(3000)},100%{opacity:0;transform:scale(.6)}}
.toast{opacity:0;animation:toast ${T}ms ease-out infinite}
@keyframes toast{0%,${pct(2100)}{opacity:0;transform:translateY(10px)}${pct(2400)}{opacity:1;transform:translateY(0)}${pct(3600)}{opacity:1;transform:translateY(-4px)}${pct(4000)},100%{opacity:0;transform:translateY(-10px)}}
.score-a{animation:score-a ${T}ms step-end infinite}
@keyframes score-a{0%{opacity:1}${pct(2300)}{opacity:0}}
.score-b{opacity:0;animation:score-b ${T}ms step-end infinite}
@keyframes score-b{0%{opacity:0}${pct(2300)}{opacity:1}}
.step1{animation:step1 ${T}ms step-end infinite}
@keyframes step1{0%{opacity:.35}${pct(600)}{opacity:1}${pct(1700)}{opacity:.35}${pct(3900)}{opacity:1}${pct(5000)}{opacity:.35}}
.step2{animation:step2 ${T}ms step-end infinite}
@keyframes step2{0%{opacity:.35}${pct(1700)}{opacity:1}${pct(3900)}{opacity:.35}}
.step3{animation:step3 ${T}ms step-end infinite}
@keyframes step3{0%{opacity:.35}${pct(5000)}{opacity:1}${pct(7300)}{opacity:.35}}
@media (prefers-reduced-motion: reduce){ .scene,.row-clear{opacity:1} .step1,.step2,.step3{opacity:1} }`;

  const emptyCells: string[] = [];
  for (let r = 0; r < 8; r += 1)
    for (let c = 0; c < 8; c += 1) {
      const { x, y } = at(c, r);
      emptyCells.push(
        `<rect x="${x}" y="${y}" width="${inner}" height="${inner}" rx="4" fill="#fffdfb" stroke="#f0dcd3" stroke-width="1.5" shape-rendering="geometricPrecision"/>`
      );
    }

  const staticBlocks = filled.map(([c, r, i]) => {
    const { x, y } = at(c, r);
    return block(x, y, color(i));
  });
  const rowBlocks = rowCells.map(({ col, fill }) => {
    const { x, y } = at(col, clearRow);
    return block(x, y, fill);
  });
  const rowY = at(0, clearRow).y;
  const bursts = [0, 2, 4, 6, 7]
    .map((c, i) => {
      const { x } = at(c, clearRow);
      return `<g class="burst" style="animation-delay:${i * 40}ms">${sparkle(x + inner / 2, rowY + inner / 2, 5, i % 2 ? '#ffffff' : INK.pink)}</g>`;
    })
    .join('');

  const steps = [
    ['1', 'Drag a piece', 'Pick one of three pieces and drop it', 'anywhere it fits on the 8×8 board.'],
    ['2', 'Fill a line', 'Complete a row or a column and it', 'blooms away for points.'],
    ['3', 'Keep the garden open', 'Chain clears for combos. The run ends', 'when no piece can fit.'],
  ] as const;
  const stepX = 660;
  const stepText = steps
    .map(
      ([n, head, a, b], i) => `<g class="step${n}" transform="translate(${stepX} ${by + 40 + i * 120})">
  <rect width="40" height="40" rx="10" fill="${INK.pink}" shape-rendering="geometricPrecision"/>
  <text x="20" y="27" text-anchor="middle" font-family="${MONO}" font-size="20" font-weight="700" fill="#ffffff">${n}</text>
  <text x="56" y="18" font-family="${FONT}" font-size="20" font-weight="700" fill="${INK.plum}">${head}</text>
  <text x="56" y="42" font-family="${FONT}" font-size="14" fill="${INK.lavender}">${a}</text>
  <text x="56" y="61" font-family="${FONT}" font-size="14" fill="${INK.lavender}">${b}</text>
</g>`
    )
    .join('\n');

  const body = `
<rect width="${W}" height="${H}" rx="24" fill="${THEMES.standard.wash}" shape-rendering="geometricPrecision"/>
<text x="${bx}" y="38" font-family="${FONT}" font-size="15" font-weight="700" letter-spacing="2" fill="${INK.lavender}">SCORE</text>
<g class="anim">
<text class="score-a" x="${bx + 72}" y="39" font-family="${MONO}" font-size="20" font-weight="700" fill="${INK.plum}">1,240</text>
<text class="score-b" x="${bx + 72}" y="39" font-family="${MONO}" font-size="20" font-weight="700" fill="${INK.raspberry}">1,400</text>
<rect x="${bx}" y="${by}" width="${8 * cell + 8}" height="${8 * cell + 8}" rx="14" fill="#f7e3da" shape-rendering="geometricPrecision"/>
${emptyCells.join('')}
<g class="scene">
  ${staticBlocks.join('')}
  <g class="row-clear">${rowBlocks.join('')}</g>
  <rect class="flash" x="${bx + 4}" y="${rowY - 2}" width="${8 * cell}" height="${inner + 4}" rx="6" fill="#ffffff" shape-rendering="geometricPrecision"/>
  ${bursts}
  <rect x="${trayX}" y="${by}" width="160" height="${8 * cell + 8}" rx="14" fill="#fff5f0" stroke="#f0dcd3" stroke-width="2" shape-rendering="geometricPrecision"/>
  <g transform="translate(${pieceL.x} ${pieceL.y})">${pieceBlocks(pieceL)}</g>
  <g transform="translate(${pieceO.x} ${pieceO.y})"><g class="move-o">${pieceBlocks(pieceO)}</g></g>
  <g transform="translate(${pieceI.x} ${pieceI.y})"><g class="move-i"><g class="row-clear">${pieceBlocks(pieceI)}</g></g></g>
  <g class="toast"><rect x="${bx + 60}" y="${rowY - 66}" width="${8 * cell - 112}" height="44" rx="22" fill="#ffffff" stroke="${INK.pink}" stroke-width="3" shape-rendering="geometricPrecision"/>
  <text x="${bx + 4 + 4 * cell}" y="${rowY - 37}" text-anchor="middle" font-family="${MONO}" font-size="19" font-weight="700" fill="${INK.raspberry}">+160 · Line bloom!</text></g>
</g>
${stepText}
</g>`;

  return svgDoc(W, H, 'The core loop: drop a piece, complete a row, and it blooms away', style, body);
};

// ---------- divider ----------

const divider = (): string => {
  const W = 1200;
  const scale = 2;
  const H = BORDER_ROWS.length * scale;
  return svgDoc(W, H, 'Butterfly and rosebud border', '', borderStrip(W, scale, 0, false));
};

mkdirSync(OUT_DIR, { recursive: true });
const files: Record<string, string> = {
  'banner.svg': banner(),
  'fairies.svg': fairies(),
  'modes.svg': modes(),
  'core-loop.svg': board(),
  'divider.svg': divider(),
};
for (const [name, svg] of Object.entries(files)) {
  writeFileSync(join(OUT_DIR, name), svg);
  console.log(`wrote docs/assets/${name} (${(svg.length / 1024).toFixed(1)} KB)`);
}
