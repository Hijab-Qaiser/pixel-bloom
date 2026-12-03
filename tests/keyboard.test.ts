import assert from 'node:assert/strict';
import { test } from 'node:test';
import { describeSpot, keyCommand, moveAnchor, moveCell } from '../src/client/game/keyboard';
import { snapAnchor, startAnchor } from '../src/client/game/placement';
import { BOARD_SIZE, EMPTY, canPlace, cellIndex, emptyBoard } from '../src/shared/puzzle/board';
import { getShape } from '../src/shared/puzzle/shapes';
import { createSessionGame, stepGame } from '../src/shared/puzzle/session';

test('keys map to puzzle commands', () => {
  assert.deepEqual(keyCommand('ArrowUp'), { type: 'move', rows: -1, cols: 0 });
  assert.deepEqual(keyCommand('ArrowRight'), { type: 'move', rows: 0, cols: 1 });
  assert.deepEqual(keyCommand('Enter'), { type: 'place' });
  assert.deepEqual(keyCommand(' '), { type: 'place' });
  assert.deepEqual(keyCommand('Escape'), { type: 'cancel' });
  assert.deepEqual(keyCommand('2'), { type: 'select', slot: 1 });
  assert.equal(keyCommand('4'), null);
  assert.equal(keyCommand('a'), null);
});

test('arrow keys move the preview but never off the board', () => {
  const wide = getShape('h4');
  let anchor = { row: 0, col: 0 };
  anchor = moveAnchor(anchor, 0, 1, wide);
  assert.deepEqual(anchor, { row: 0, col: 1 });
  for (let i = 0; i < 10; i += 1) anchor = moveAnchor(anchor, 0, 1, wide);
  assert.deepEqual(anchor, { row: 0, col: BOARD_SIZE - 4 }, 'a 4-wide piece stops at column 5');
  anchor = moveAnchor(anchor, -1, 0, wide);
  assert.equal(anchor.row, 0);
  assert.equal(moveCell(0, -1, -1), 0);
  assert.equal(moveCell(cellIndex(7, 7), 1, 1), cellIndex(7, 7));
  assert.equal(moveCell(cellIndex(3, 3), 1, 0), cellIndex(4, 3));
});

test('a newly selected piece starts on a spot where it fits', () => {
  const board = emptyBoard();
  // Fill the middle so the centre doesn't fit a 2×2 square.
  const middle: [number, number][] = [[3, 3], [3, 4], [4, 3], [4, 4]];
  for (const [r, c] of middle) board[cellIndex(r, c)] = 0;
  const square = getShape('sq2');
  const anchor = startAnchor(board, square, null);
  assert.ok(canPlace(board, square, anchor.row, anchor.col));
  // The previous spot is kept when it still fits.
  assert.deepEqual(startAnchor(board, square, { row: 0, col: 0 }), { row: 0, col: 0 });
});

test('keyboard placement plays a full move: select, move, place', () => {
  const setup = { mode: 'endless', fairy: 'haya', seed: 99, stage: null, dateKey: '2026-12-03' } as const;
  let game = createSessionGame(setup);
  const select = keyCommand('1');
  assert.ok(select?.type === 'select');
  const piece = game.tray[select.slot];
  assert.ok(piece);
  const shape = getShape(piece.shapeId);

  let cursor = startAnchor(game.board, shape, null);
  for (const key of ['ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowLeft', 'ArrowLeft', 'ArrowLeft']) {
    const command = keyCommand(key);
    assert.ok(command?.type === 'move');
    cursor = moveAnchor(cursor, command.rows, command.cols, shape);
  }
  assert.equal(cursor.col, 0, 'moved to the left edge');
  assert.ok(keyCommand('Enter')?.type === 'place');
  const step = stepGame(game, { type: 'place', slot: select.slot, row: cursor.row, col: cursor.col });
  assert.ok(step.ok);
  game = step.state;
  const [firstRow, firstCol] = shape.cells[0] ?? [0, 0];
  assert.notEqual(game.board[cellIndex(cursor.row + firstRow, cursor.col + firstCol)], EMPTY);
  assert.equal(game.tray[select.slot], null);
  assert.match(describeSpot(cursor, true, 0), /^Row \d, column 1: fits\.$/);
});

test('drag & drop snaps a slightly-off drop to the nearest spot that fits', () => {
  const board = emptyBoard();
  board[cellIndex(2, 2)] = 0;
  const dot = getShape('dot');
  // Exactly over a free cell.
  assert.deepEqual(snapAnchor(board, dot, 4.1, 4.2), { row: 4, col: 4 });
  // Rounds onto the filled cell (2,2): nudged to a free neighbour instead.
  const nudged = snapAnchor(board, dot, 2.4, 2.3);
  assert.ok(nudged);
  assert.notDeepEqual(nudged, { row: 2, col: 2 });
  assert.ok(canPlace(board, dot, nudged.row, nudged.col));
  // Far off the board: nothing.
  assert.equal(snapAnchor(board, dot, -3, 1), null);
});
