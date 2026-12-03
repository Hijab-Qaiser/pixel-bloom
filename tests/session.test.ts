import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EMPTY } from '../src/shared/puzzle/board';
import { PIECE_KINDS } from '../src/shared/puzzle/game';
import { SCORE_BOOST_MULTIPLIER, dailySeed, rulesForFairy } from '../src/shared/puzzle/modes';
import {
  createSessionGame,
  emptyPowerCounts,
  parseActions,
  replayGame,
  stepGame,
  unpaidPowerUp,
  type LoggedAction,
  type SessionSetup,
} from '../src/shared/puzzle/session';
import { autoplay, illegalPlacement, legalPlacements } from './helpers/play';

const endless: SessionSetup = { mode: 'endless', fairy: 'haya', seed: 424242, stage: null, dateKey: '2026-12-03' };

test('daily puzzle is identical for every player on the same date', () => {
  const a = createSessionGame({ mode: 'daily', fairy: 'haya', seed: dailySeed('2026-12-03'), stage: null, dateKey: '2026-12-03' });
  const b = createSessionGame({ mode: 'daily', fairy: 'kiro', seed: dailySeed('2026-12-03'), stage: null, dateKey: '2026-12-03' });
  assert.deepEqual(a.board, b.board);
  assert.deepEqual(a.tray, b.tray);
  assert.equal(a.rng, b.rng);
});

test('daily puzzle changes from one day to the next', () => {
  const today = createSessionGame({ mode: 'daily', fairy: 'haya', seed: dailySeed('2026-12-03'), stage: null, dateKey: '2026-12-03' });
  const tomorrow = createSessionGame({ mode: 'daily', fairy: 'haya', seed: dailySeed('2026-12-04'), stage: null, dateKey: '2026-12-04' });
  assert.notDeepEqual(today.tray, tomorrow.tray);
});

test('stages start with the seeded prefill and the stage goal', () => {
  const stage = createSessionGame({ mode: 'stages', fairy: 'haya', seed: 7, stage: 3, dateKey: '2026-12-03' });
  assert.equal(stage.rules.targetScore, 350);
  assert.equal(stage.board.filter((cell) => cell !== EMPTY).length, 8);
});

test('pieces use all eight theme item kinds', () => {
  const kinds = new Set<number>();
  const { actions } = autoplay(createSessionGame(endless), 'firstFit', 300);
  let state = createSessionGame(endless);
  for (const piece of state.tray) if (piece) kinds.add(piece.kind);
  for (const action of actions) {
    const step = stepGame(state, action);
    assert.ok(step.ok);
    state = step.state;
    for (const piece of state.tray) if (piece) kinds.add(piece.kind);
  }
  assert.equal(PIECE_KINDS, 8);
  assert.ok([...kinds].every((kind) => kind >= 0 && kind < 8));
  assert.ok(kinds.size >= 6, `only saw kinds ${[...kinds].join(',')}`);
});

test('replaying a saved log restores the exact game, undo history included', () => {
  let live = createSessionGame(endless);
  const log: LoggedAction[] = [];
  const play = (action: LoggedAction) => {
    const step = stepGame(live, action);
    assert.ok(step.ok, `step failed: ${step.ok ? '' : step.reason}`);
    live = step.state;
    log.push(action);
  };
  play({ type: 'boost' });
  for (let i = 0; i < 12; i += 1) {
    const move = legalPlacements(live)[0];
    assert.ok(move);
    play(move);
  }
  play({ type: 'swap' });
  play({ type: 'bomb', row: 4, col: 4 });
  const move = legalPlacements(live)[0];
  assert.ok(move);
  play(move);
  play({ type: 'undo' });

  const restored = replayGame(endless, log);
  assert.ok(restored.ok);
  assert.deepEqual(restored.state, live);
  assert.deepEqual(restored.used, { swap: 1, bomb: 1, lineBomb: 0, undo: 1, scoreBoost: 1 });
});

test('score boost multiplies points and only works before the first move', () => {
  const plain = createSessionGame(endless);
  const boosted = stepGame(plain, { type: 'boost' });
  assert.ok(boosted.ok);
  assert.equal(boosted.state.rules.scoreMultiplier, rulesForFairy('haya').scoreMultiplier * SCORE_BOOST_MULTIPLIER);
  assert.equal(stepGame(boosted.state, { type: 'boost' }).ok, false, 'second boost');

  const move = legalPlacements(plain)[0];
  assert.ok(move);
  const afterMove = stepGame(plain, move);
  assert.ok(afterMove.ok);
  assert.equal(stepGame(afterMove.state, { type: 'boost' }).ok, false, 'boost after a move');
});

test('illegal moves are rejected, not ignored', () => {
  const state = createSessionGame({ mode: 'stages', fairy: 'haya', seed: 11, stage: 12, dateKey: '2026-12-03' });
  const bad = illegalPlacement(state);
  assert.ok(bad);
  const result = replayGame({ mode: 'stages', fairy: 'haya', seed: 11, stage: 12, dateKey: '2026-12-03' }, [bad]);
  assert.equal(result.ok, false);
  assert.equal(stepGame(createSessionGame(endless), { type: 'undo' }).ok, false, 'undo with no history');
});

test('action parsing rejects malformed or out-of-range moves', () => {
  assert.deepEqual(parseActions([{ type: 'place', slot: 0, row: 1, col: 2 }]), [{ type: 'place', slot: 0, row: 1, col: 2 }]);
  assert.equal(parseActions([{ type: 'place', slot: 3, row: 0, col: 0 }]), null);
  assert.equal(parseActions([{ type: 'place', slot: 0, row: 8, col: 0 }]), null);
  assert.equal(parseActions([{ type: 'place', slot: 0, row: 1.5, col: 0 }]), null);
  assert.equal(parseActions([{ type: 'bomb', row: -1, col: 0 }]), null);
  assert.equal(parseActions([{ type: 'lineBomb', axis: 'diagonal', index: 0 }]), null);
  assert.equal(parseActions([{ type: 'score', points: 99999 }]), null);
  assert.equal(parseActions('nope'), null);
  assert.equal(parseActions([{ type: 'swap' }], 0), null, 'over the length cap');
});

test('power-ups used beyond what was paid are detected', () => {
  const used = { ...emptyPowerCounts(), bomb: 2 };
  assert.equal(unpaidPowerUp(used, { ...emptyPowerCounts(), bomb: 2 }), null);
  assert.equal(unpaidPowerUp(used, { ...emptyPowerCounts(), bomb: 1 }), 'bomb');
});

test('a finished game accepts no further moves', () => {
  const { state } = autoplay(createSessionGame(endless), 'firstFit');
  assert.equal(state.status, 'over');
  const anyMove = { type: 'place', slot: 0, row: 0, col: 0 } as const;
  assert.equal(stepGame(state, anyMove).ok, false);
  // Rescue power-ups are still allowed on a stuck board.
  assert.equal(stepGame(state, { type: 'swap' }).ok, true);
});
