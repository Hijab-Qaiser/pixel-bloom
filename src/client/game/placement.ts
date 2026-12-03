// Pure placement helpers shared by drag & drop, tap-to-place and keyboard play.
import { BOARD_SIZE, canPlace, fullLines, lineCount, placeShape, type Board } from '../../shared/puzzle/board';
import type { Shape } from '../../shared/puzzle/shapes';

export type Anchor = { row: number; col: number };

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

/** Keeps a piece fully on the board. */
export const clampAnchor = (anchor: Anchor, shape: Shape): Anchor => ({
  row: clamp(anchor.row, 0, BOARD_SIZE - shape.rows),
  col: clamp(anchor.col, 0, BOARD_SIZE - shape.cols),
});

/** How far (in cells) a drop may be nudged to the nearest spot that fits. */
export const SNAP_RADIUS = 0.75;

/**
 * Drag & drop: `row`/`col` are the piece's exact top-left in cell units.
 * Picks the closest anchor that fits, so a drop that is slightly off still
 * lands where the player meant. Null when nothing fits nearby.
 */
export const snapAnchor = (board: Board, shape: Shape, row: number, col: number): Anchor | null => {
  let best: Anchor | null = null;
  let bestDistance = Infinity;
  const baseRow = Math.round(row);
  const baseCol = Math.round(col);
  for (let dr = -1; dr <= 1; dr += 1) {
    for (let dc = -1; dc <= 1; dc += 1) {
      const candidate = { row: baseRow + dr, col: baseCol + dc };
      const distance = Math.hypot(candidate.row - row, candidate.col - col);
      if (distance > SNAP_RADIUS || distance >= bestDistance) continue;
      if (!canPlace(board, shape, candidate.row, candidate.col)) continue;
      best = candidate;
      bestDistance = distance;
    }
  }
  return best;
};

/** Lines a placement would complete (0 when it doesn't fit). */
export const linesCleared = (board: Board, shape: Shape, anchor: Anchor, kind = 0): number =>
  canPlace(board, shape, anchor.row, anchor.col) ? lineCount(fullLines(placeShape(board, shape, anchor.row, anchor.col, kind))) : 0;

/**
 * Where the keyboard cursor starts for a newly selected piece: the previous
 * spot if it still fits, else the fitting spot closest to the board centre.
 */
export const startAnchor = (board: Board, shape: Shape, previous: Anchor | null): Anchor => {
  if (previous) {
    const kept = clampAnchor(previous, shape);
    if (canPlace(board, shape, kept.row, kept.col)) return kept;
  }
  const centre = { row: (BOARD_SIZE - shape.rows) / 2, col: (BOARD_SIZE - shape.cols) / 2 };
  let best: Anchor | null = null;
  let bestDistance = Infinity;
  for (let row = 0; row <= BOARD_SIZE - shape.rows; row += 1) {
    for (let col = 0; col <= BOARD_SIZE - shape.cols; col += 1) {
      const distance = Math.hypot(row - centre.row, col - centre.col);
      if (distance < bestDistance && canPlace(board, shape, row, col)) {
        best = { row, col };
        bestDistance = distance;
      }
    }
  }
  return best ?? clampAnchor({ row: Math.floor(centre.row), col: Math.floor(centre.col) }, shape);
};
