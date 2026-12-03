// Keyboard controls for the puzzle, kept pure so they can be unit-tested.
import { BOARD_SIZE } from '../../shared/puzzle/board';
import type { Shape } from '../../shared/puzzle/shapes';
import { clampAnchor, type Anchor } from './placement';

export type KeyCommand =
  | { type: 'select'; slot: number }
  | { type: 'move'; rows: number; cols: number }
  | { type: 'place' }
  | { type: 'cancel' };

const MOVES: Readonly<Record<string, [number, number]>> = {
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1],
};

/** Maps a KeyboardEvent.key to a puzzle command (null = not ours). */
export const keyCommand = (key: string): KeyCommand | null => {
  const move = MOVES[key];
  if (move) return { type: 'move', rows: move[0], cols: move[1] };
  if (key === 'Enter' || key === ' ' || key === 'Spacebar') return { type: 'place' };
  if (key === 'Escape' || key === 'Esc') return { type: 'cancel' };
  if (key === '1' || key === '2' || key === '3') return { type: 'select', slot: Number(key) - 1 };
  return null;
};

/** Moves a piece's anchor, staying on the board. */
export const moveAnchor = (anchor: Anchor, rows: number, cols: number, shape: Shape): Anchor =>
  clampAnchor({ row: anchor.row + rows, col: anchor.col + cols }, shape);

/** Moves the single-cell power-up cursor (Bomb / Line Bomb). */
export const moveCell = (cell: number, rows: number, cols: number): number => {
  const row = Math.min(Math.max(Math.floor(cell / BOARD_SIZE) + rows, 0), BOARD_SIZE - 1);
  const col = Math.min(Math.max((cell % BOARD_SIZE) + cols, 0), BOARD_SIZE - 1);
  return row * BOARD_SIZE + col;
};

/** Plain-language piece description for screen readers. */
export const describeShape = (shape: Shape) => {
  const blocks = shape.cells.length;
  return `${blocks} block${blocks === 1 ? '' : 's'}, ${shape.cols} wide by ${shape.rows} tall`;
};

/** "Row 3, column 5: fits, clears 1 line." */
export const describeSpot = (anchor: Anchor, fits: boolean, lines: number) =>
  `Row ${anchor.row + 1}, column ${anchor.col + 1}: ${
    fits ? (lines > 0 ? `fits, clears ${lines} line${lines === 1 ? '' : 's'}` : 'fits') : "doesn't fit"
  }.`;
