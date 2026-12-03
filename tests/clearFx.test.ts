import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LINE_STAGGER_MS, RIPPLE_MS, SPARK_LEAD_MS, clearSize, clearTitle, planClear } from '../src/client/game/clearFx';
import { BOARD_SIZE, cellIndex } from '../src/shared/puzzle/board';
import type { ClearEvent } from '../src/shared/puzzle/game';

const rowCells = (row: number) => Array.from({ length: BOARD_SIZE }, (_, col) => ({ index: cellIndex(row, col), kind: 1 }));
const colCells = (col: number) => Array.from({ length: BOARD_SIZE }, (_, row) => ({ index: cellIndex(row, col), kind: 2 }));

const clearOf = (rows: number[], cols: number[]): ClearEvent => {
  const seen = new Map<number, { index: number; kind: number }>();
  for (const cell of [...rows.flatMap(rowCells), ...cols.flatMap(colCells)]) seen.set(cell.index, cell);
  return { id: 1, rows, cols, cells: [...seen.values()], points: 20, combo: 1 };
};

test('a single row: one beam, three sparkles that fly off the row, a ripple from its middle', () => {
  const plan = planClear(clearOf([2], []));
  assert.equal(plan.lines, 1);
  assert.deepEqual(plan.beams, [{ axis: 'row', index: 2, delayMs: 0 }]);
  assert.equal(plan.sparks.length, 3);
  for (const spark of plan.sparks) {
    assert.equal(spark.y, 2.5, 'sparkles start on the row');
    assert.ok(Math.abs(spark.dy) > Math.abs(spark.dx), 'and fly across it');
    assert.equal(spark.delayMs, SPARK_LEAD_MS);
  }
  // The middle cells pop first, the ends last.
  const delayAt = (col: number) => plan.cells.find((cell) => cell.index === cellIndex(2, col))?.delayMs;
  assert.ok((delayAt(3) ?? -1) < (delayAt(0) ?? -1));
  assert.ok((delayAt(4) ?? -1) < (delayAt(7) ?? -1));
  assert.equal(delayAt(0), 4 * RIPPLE_MS);
});

test('multi-line clears chain their beams and sparkles on one clock', () => {
  const plan = planClear(clearOf([1, 6], [3]));
  assert.equal(plan.lines, 3);
  assert.deepEqual(
    plan.beams.map((beam) => [beam.axis, beam.index, beam.delayMs]),
    [
      ['row', 1, 0],
      ['row', 6, LINE_STAGGER_MS],
      ['col', 3, LINE_STAGGER_MS * 2],
    ]
  );
  assert.equal(plan.sparks.length, 3 * 4, 'four sparkles per line on bigger clears');
  for (const beam of plan.beams) {
    const own = plan.sparks.filter((spark) => (beam.axis === 'row' ? spark.y === beam.index + 0.5 : spark.x === beam.index + 0.5));
    assert.ok(own.length >= 4);
    assert.ok(own.every((spark) => spark.delayMs === beam.delayMs + SPARK_LEAD_MS), `${beam.axis} ${beam.index} sparkles start with its beam`);
  }
  // Shared cells are only popped once, and the whole burst finishes quickly.
  assert.equal(new Set(plan.cells.map((cell) => cell.index)).size, plan.cells.length);
  assert.ok(Math.max(...plan.cells.map((cell) => cell.delayMs)) <= 5 * RIPPLE_MS);
});

test('the floating score sits over the clear but never off the board', () => {
  const top = planClear(clearOf([0], []));
  assert.ok(top.centre.y >= 26 && top.centre.y < 50);
  assert.equal(top.centre.x, 50);
  const right = planClear(clearOf([], [7]));
  assert.ok(right.centre.x <= 76 && right.centre.x > 50);
});

test('multi-line titles and sizes grow with the clear', () => {
  assert.equal(clearTitle(1), null);
  assert.equal(clearTitle(2), 'Double!');
  assert.equal(clearTitle(3), 'Triple!');
  assert.equal(clearTitle(4), 'Quad!');
  assert.equal(clearTitle(6), 'Super Bloom!');
  assert.deepEqual([1, 2, 3, 5].map(clearSize), [1, 2, 3, 3]);
});
