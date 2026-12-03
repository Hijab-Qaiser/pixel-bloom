import type { Shape } from './shapes';

export const BOARD_SIZE = 8;
export const CELL_COUNT = BOARD_SIZE * BOARD_SIZE;
/** Empty cell. Filled cells hold the piece kind (0…PIECE_KINDS-1). */
export const EMPTY = -1;

export type Board = readonly number[];

export const emptyBoard = (): number[] => Array.from({ length: CELL_COUNT }, () => EMPTY);

export const cellIndex = (row: number, col: number) => row * BOARD_SIZE + col;

const inBounds = (row: number, col: number) =>
  row >= 0 && row < BOARD_SIZE && col >= 0 && col < BOARD_SIZE;

/** Board indices a shape would cover with its top-left at (row, col), or null if off-board. */
export const shapeCells = (shape: Shape, row: number, col: number): number[] | null => {
  const cells: number[] = [];
  for (const [dr, dc] of shape.cells) {
    const r = row + dr;
    const c = col + dc;
    if (!inBounds(r, c)) return null;
    cells.push(cellIndex(r, c));
  }
  return cells;
};

export const canPlace = (board: Board, shape: Shape, row: number, col: number): boolean => {
  const cells = shapeCells(shape, row, col);
  return cells !== null && cells.every((index) => board[index] === EMPTY);
};

export const placeShape = (board: Board, shape: Shape, row: number, col: number, kind: number): number[] => {
  const next = [...board];
  for (const index of shapeCells(shape, row, col) ?? []) next[index] = kind;
  return next;
};

export type Lines = { rows: number[]; cols: number[] };

export const fullLines = (board: Board): Lines => {
  const rows: number[] = [];
  const cols: number[] = [];
  for (let i = 0; i < BOARD_SIZE; i += 1) {
    let rowFull = true;
    let colFull = true;
    for (let j = 0; j < BOARD_SIZE; j += 1) {
      if (board[cellIndex(i, j)] === EMPTY) rowFull = false;
      if (board[cellIndex(j, i)] === EMPTY) colFull = false;
    }
    if (rowFull) rows.push(i);
    if (colFull) cols.push(i);
  }
  return { rows, cols };
};

export const lineCount = (lines: Lines) => lines.rows.length + lines.cols.length;

/** Every board index that belongs to one of the given rows or columns. */
export const lineCellSet = (lines: Lines): Set<number> => {
  const cells = new Set<number>();
  for (const row of lines.rows) for (let c = 0; c < BOARD_SIZE; c += 1) cells.add(cellIndex(row, c));
  for (const col of lines.cols) for (let r = 0; r < BOARD_SIZE; r += 1) cells.add(cellIndex(r, col));
  return cells;
};

export type ClearedCell = { index: number; kind: number };

/** Empties the given cells and reports what was there (for sparkle effects). */
export const clearCells = (board: Board, indices: Iterable<number>): { board: number[]; cleared: ClearedCell[] } => {
  const next = [...board];
  const cleared: ClearedCell[] = [];
  for (const index of indices) {
    const kind = next[index];
    if (kind !== undefined && kind !== EMPTY) {
      cleared.push({ index, kind });
      next[index] = EMPTY;
    }
  }
  return { board: next, cleared };
};

export const fitsAnywhere = (board: Board, shape: Shape): boolean => {
  for (let row = 0; row <= BOARD_SIZE - shape.rows; row += 1) {
    for (let col = 0; col <= BOARD_SIZE - shape.cols; col += 1) {
      if (canPlace(board, shape, row, col)) return true;
    }
  }
  return false;
};

/** 3×3 square centred on (row, col), clipped to the board. */
export const bombCells = (row: number, col: number): number[] => {
  const cells: number[] = [];
  for (let r = row - 1; r <= row + 1; r += 1) {
    for (let c = col - 1; c <= col + 1; c += 1) {
      if (inBounds(r, c)) cells.push(cellIndex(r, c));
    }
  }
  return cells;
};

export const lineBombCells = (axis: 'row' | 'col', index: number): number[] =>
  Array.from({ length: BOARD_SIZE }, (_, i) => (axis === 'row' ? cellIndex(index, i) : cellIndex(i, index)));
