import { BOARD_SIZE } from '../../shared/puzzle/board';
import type { ClearEvent } from '../../shared/puzzle/game';

/**
 * Plans the line-clear celebration so every piece of it shares one clock:
 * the cleared lines flash in a quick chain, their tiles pop outward from the
 * clear's centre, and sparkles burst from each line just as it flashes.
 * Pure maths, no DOM, so the timing is unit-tested.
 */

/** Delay between one cleared line flashing and the next. */
export const LINE_STAGGER_MS = 50;
/** Extra delay per cell of distance from the clear's centre (the ripple). */
export const RIPPLE_MS = 26;
/** Sparkles leave a line this long after it starts to flash. */
export const SPARK_LEAD_MS = 70;

export type ClearAxis = 'row' | 'col';

export type ClearBeam = { axis: ClearAxis; index: number; delayMs: number };

export type ClearSpark = {
  /** Centre of the sparkle in board cells (0.5 is the middle of the first cell). */
  x: number;
  y: number;
  /** Flight direction in cells; the CSS scales it by the cell size. */
  dx: number;
  dy: number;
  delayMs: number;
  /** Which of the three sparkle colours (accent, gold, white). */
  tone: 0 | 1 | 2;
};

export type ClearCellFx = { index: number; kind: number; delayMs: number };

export type ClearPlan = {
  lines: number;
  beams: ClearBeam[];
  cells: ClearCellFx[];
  sparks: ClearSpark[];
  /** Where the floating score sits, as a percentage of the board (kept clear of the edges). */
  centre: { x: number; y: number };
};

/** Positions along a line where sparkles start: more for bigger clears. */
const sparkStops = (lines: number): number[] => (lines >= 2 ? [0.5, 2.5, 5.5, 7.5] : [1.5, 4, 6.5]);

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const TONES: readonly ClearSpark['tone'][] = [0, 1, 2];

export const planClear = (clear: ClearEvent): ClearPlan => {
  const lines = clear.rows.length + clear.cols.length;
  const order: { axis: ClearAxis; index: number }[] = [
    ...clear.rows.map((index): { axis: ClearAxis; index: number } => ({ axis: 'row', index })),
    ...clear.cols.map((index): { axis: ClearAxis; index: number } => ({ axis: 'col', index })),
  ];
  const beams: ClearBeam[] = order.map((line, position) => ({ ...line, delayMs: position * LINE_STAGGER_MS }));

  // The centre of everything that cleared, in cell coordinates.
  const count = Math.max(1, clear.cells.length);
  const centreRow = clear.cells.reduce((sum, cell) => sum + Math.floor(cell.index / BOARD_SIZE), 0) / count;
  const centreCol = clear.cells.reduce((sum, cell) => sum + (cell.index % BOARD_SIZE), 0) / count;

  const cells = clear.cells.map(({ index, kind }) => {
    const row = Math.floor(index / BOARD_SIZE);
    const col = index % BOARD_SIZE;
    const ring = Math.round(Math.max(Math.abs(row - centreRow), Math.abs(col - centreCol)));
    return { index, kind, delayMs: ring * RIPPLE_MS };
  });

  const stops = sparkStops(lines);
  const sparks = beams.flatMap((beam, position) =>
    stops.map((along, i): ClearSpark => {
      // Alternate sides of the line, with a little sideways drift.
      const away = i % 2 === 0 ? -1.3 : 1.3;
      const drift = (i - (stops.length - 1) / 2) * 0.25;
      const across = beam.index + 0.5;
      const tone = TONES[(position + i) % TONES.length] ?? 0;
      return beam.axis === 'row'
        ? { x: along, y: across, dx: drift, dy: away, delayMs: beam.delayMs + SPARK_LEAD_MS, tone }
        : { x: across, y: along, dx: away, dy: drift, delayMs: beam.delayMs + SPARK_LEAD_MS, tone };
    })
  );

  const centre = {
    x: clamp(((centreCol + 0.5) / BOARD_SIZE) * 100, 24, 76),
    y: clamp(((centreRow + 0.5) / BOARD_SIZE) * 100, 26, 74),
  };

  return { lines, beams, cells, sparks, centre };
};

/** The cheer that rides along with the score for multi-line clears. */
export const clearTitle = (lines: number): string | null => {
  if (lines >= 5) return 'Super Bloom!';
  if (lines === 4) return 'Quad!';
  if (lines === 3) return 'Triple!';
  if (lines === 2) return 'Double!';
  return null;
};

/** Size step for the floating score: 1 line, 2 lines, 3 or more. */
export const clearSize = (lines: number): 1 | 2 | 3 => (lines >= 3 ? 3 : lines === 2 ? 2 : 1);
