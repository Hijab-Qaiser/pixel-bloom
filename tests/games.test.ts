import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  GameRuleError,
  SyncMismatchError,
  applyStaminaItem,
  finishSession,
  loadActiveSession,
  resultsKey,
  sessionKey,
  spendGameItem,
  startSession,
  syncSession,
  type GameDeps,
} from '../src/server/core/games';
import { loadProfile, updateProfile } from '../src/server/core/player';
import { ITEM_IDS } from '../src/shared/game';
import type { MissionMetric } from '../src/shared/missions';
import type { Inventory } from '../src/shared/player';
import { STAGES, dailySeed } from '../src/shared/puzzle/modes';
import { createSessionGame, replayGame, stepGame, type LoggedAction } from '../src/shared/puzzle/session';
import { HEART_REGEN_MS, MAX_HEARTS } from '../src/shared/stamina';
import { createMemoryStore, type MemoryStore } from './helpers/memoryStore';
import { autoplay, illegalPlacement, legalPlacements } from './helpers/play';

const USER = 't2_tester';
const NOON = new Date('2026-12-03T12:00:00Z');

type Harness = GameDeps & { store: MemoryStore; missions: [MissionMetric, number][] };

const harness = (now = NOON, store = createMemoryStore()): Harness => {
  let ids = 0;
  let seeds = 1000;
  const missions: [MissionMetric, number][] = [];
  return {
    store,
    now,
    missions,
    newId: () => `session-${(ids += 1)}`,
    newSeed: () => (seeds += 7919),
    recordMission: async (metric, value) => {
      missions.push([metric, value]);
    },
  };
};

const at = (deps: Harness, now: Date): Harness => ({ ...deps, now });

const giveItems = (deps: Harness, items: Partial<Inventory>) =>
  updateProfile(deps.store, USER, (p) => {
    for (const id of ITEM_IDS) p.inventory[id] += items[id] ?? 0;
  });

/** Rejects with a GameRuleError whose message matches. */
const rejectsRule = (promise: Promise<unknown>, pattern: RegExp) =>
  assert.rejects(promise, (error: unknown) => error instanceof GameRuleError && pattern.test(error.message));

test('the server issues the session id and seed, and saves the game for later', async () => {
  const deps = harness();
  const { session } = await startSession(deps, USER, 'endless', 'sea');
  assert.equal(session.sessionId, 'session-1');
  assert.equal(session.setup.seed, 1000 + 7919);
  assert.equal(session.setup.fairy, 'haya');
  assert.ok(deps.store.strings.has(sessionKey(USER)));

  const start = createSessionGame(session.setup);
  const moves = autoplay(start, 'firstFit', 6).actions;
  assert.equal(await syncSession(deps, USER, { sessionId: session.sessionId, from: 0, actions: moves, themeId: 'snow' }), 6);

  // "Continue": the saved session replays to the exact same position.
  const saved = await loadActiveSession(deps, USER);
  assert.ok(saved);
  assert.equal(saved.themeId, 'snow');
  assert.equal(saved.actions.length, 6);
  const restored = replayGame(saved.setup, saved.actions);
  const live = autoplay(start, 'firstFit', 6).state;
  assert.ok(restored.ok);
  assert.deepEqual(restored.state, live);
  assert.equal(saved.score, live.score);
});

test('daily sessions share the date seed for every player', async () => {
  const deps = harness();
  const { session } = await startSession(deps, USER, 'daily', 'standard');
  const other = await startSession(harness(), 't2_other', 'daily', 'standard');
  assert.equal(session.setup.seed, dailySeed('2026-12-03'));
  assert.equal(other.session.setup.seed, session.setup.seed);
});

test('an expired daily cannot be resumed as the current challenge', async () => {
  const deps = harness();
  await startSession(deps, USER, 'daily', 'standard');
  assert.ok(await loadActiveSession(deps, USER));
  const tomorrow = at(deps, new Date('2026-12-04T00:05:00Z'));
  assert.equal(await loadActiveSession(tomorrow, USER), null);
  assert.equal(deps.store.strings.has(sessionKey(USER)), false, 'expired daily is discarded');
});

test('autosave is append-only and safe to retry', async () => {
  const deps = harness();
  const { session } = await startSession(deps, USER, 'endless', 'standard');
  const moves = autoplay(createSessionGame(session.setup), 'firstFit', 8).actions;
  const id = session.sessionId;

  assert.equal(await syncSession(deps, USER, { sessionId: id, from: 0, actions: moves.slice(0, 5), themeId: 'standard' }), 5);
  // A retried upload that overlaps what is saved is accepted once.
  assert.equal(await syncSession(deps, USER, { sessionId: id, from: 3, actions: moves.slice(3, 8), themeId: 'standard' }), 8);
  assert.equal(await syncSession(deps, USER, { sessionId: id, from: 0, actions: moves, themeId: 'standard' }), 8);

  // Rewriting history is refused.
  const rewritten = [...moves];
  rewritten[1] = { type: 'swap' };
  await rejectsRule(syncSession(deps, USER, { sessionId: id, from: 0, actions: rewritten, themeId: 'standard' }), /cannot be changed/);
  // Gaps report how many moves the server holds.
  await assert.rejects(
    syncSession(deps, USER, { sessionId: id, from: 20, actions: [], themeId: 'standard' }),
    (error: unknown) => error instanceof SyncMismatchError && error.synced === 8
  );
  // A stale or unknown session is refused.
  await rejectsRule(syncSession(deps, USER, { sessionId: 'nope', from: 8, actions: [], themeId: 'standard' }), /no longer active/);
});

test('server-side validation rejects invalid moves', async () => {
  const deps = harness();
  const { session } = await startSession(deps, USER, 'endless', 'standard');
  const start = createSessionGame(session.setup);
  const [first] = legalPlacements(start);
  assert.ok(first);
  const after = stepGame(start, first);
  assert.ok(after.ok);
  const bad = illegalPlacement(after.state);
  assert.ok(bad);
  await rejectsRule(
    syncSession(deps, USER, { sessionId: session.sessionId, from: 0, actions: [first, bad], themeId: 'standard' }),
    /Move 2 was rejected/
  );
  await rejectsRule(
    syncSession(deps, USER, { sessionId: session.sessionId, from: 0, actions: [{ type: 'teleport' }], themeId: 'standard' }),
    /wilted/
  );
  const saved = await loadActiveSession(deps, USER);
  assert.equal(saved?.actions.length, 0, 'nothing was saved');
});

test('power-ups must be owned and paid for before they count', async () => {
  const deps = harness();
  const { session } = await startSession(deps, USER, 'endless', 'standard');
  const id = session.sessionId;
  const swap: LoggedAction[] = [{ type: 'swap' }];

  // Used without paying: rejected.
  await rejectsRule(syncSession(deps, USER, { sessionId: id, from: 0, actions: swap, themeId: 'standard' }), /without being spent/);
  // Paying without owning: rejected.
  await rejectsRule(spendGameItem(deps, USER, id, 'swap'), /none of those left/);

  await giveItems(deps, { swap: 2, scoreBoost: 1 });
  const profile = await spendGameItem(deps, USER, id, 'swap');
  assert.equal(profile.inventory.swap, 1);
  assert.equal(await syncSession(deps, USER, { sessionId: id, from: 0, actions: swap, themeId: 'standard' }), 1);
  // One paid swap cannot be used twice.
  await rejectsRule(syncSession(deps, USER, { sessionId: id, from: 1, actions: swap, themeId: 'standard' }), /without being spent/);
  // Score Boost only before the first move.
  await rejectsRule(spendGameItem(deps, USER, id, 'scoreBoost'), /before your first move/);
  assert.equal((await loadProfile(deps.store, USER)).inventory.scoreBoost, 1, 'boost not consumed');
});

const playToEnd = async (deps: Harness, mode: 'endless' | 'stages' | 'daily', policy: 'firstFit' | 'bestScore' = 'firstFit') => {
  const { session } = await startSession(deps, USER, mode, 'standard');
  const { actions, state } = autoplay(createSessionGame(session.setup), policy);
  await syncSession(deps, USER, { sessionId: session.sessionId, from: 0, actions: actions.slice(0, 10), themeId: 'standard' });
  return { session, actions, state };
};

test('finish replays the moves and computes score, records and rewards itself', async () => {
  const deps = harness();
  const { session, actions, state } = await playToEnd(deps, 'endless');
  assert.equal(state.status, 'over');

  const { outcome, profile } = await finishSession(deps, USER, {
    sessionId: session.sessionId,
    from: 10,
    actions: actions.slice(10),
    clientScore: state.score,
  });
  assert.equal(outcome.score, state.score);
  assert.equal(outcome.linesCleared, state.linesCleared);
  assert.equal(outcome.maxCombo, state.maxCombo);
  assert.equal(outcome.duplicate, false);
  assert.equal(profile.records.endlessBest, state.score);
  assert.equal(profile.inventory.fairyShard, outcome.shards);
  assert.deepEqual(deps.missions, [
    ['gamesPlayed', 1],
    ['linesCleared', state.linesCleared],
    ['endlessBestScore', state.score],
  ]);
  assert.equal(await loadActiveSession(deps, USER), null, 'autosave cleared after finishing');
});

test('fabricated scores are rejected and grant nothing', async () => {
  const deps = harness();
  const { session, actions, state } = await playToEnd(deps, 'endless');
  await rejectsRule(
    finishSession(deps, USER, { sessionId: session.sessionId, from: 0, actions, clientScore: state.score + 5000 }),
    /doesn't match/
  );
  await rejectsRule(
    finishSession(deps, USER, { sessionId: session.sessionId, from: 0, actions, clientScore: '99999' }),
    /doesn't match/
  );
  // Claiming a game is over after only a few moves.
  const fresh = await startSession(deps, USER, 'endless', 'standard');
  const few = autoplay(createSessionGame(fresh.session.setup), 'firstFit', 3);
  await rejectsRule(
    finishSession(deps, USER, { sessionId: fresh.session.sessionId, from: 0, actions: few.actions, clientScore: few.state.score }),
    /isn't over yet/
  );
  const profile = await loadProfile(deps.store, USER);
  assert.equal(profile.records.endlessBest, 0);
  assert.equal(profile.inventory.fairyShard, 0);
  assert.equal(deps.missions.length, 0);
});

test('duplicate submissions never pay out twice', async () => {
  const deps = harness();
  const { session, actions, state } = await playToEnd(deps, 'endless', 'bestScore');
  const input = { sessionId: session.sessionId, from: 0, actions, clientScore: state.score };
  const first = await finishSession(deps, USER, input);
  assert.ok(first.outcome.shards > 0, 'test game should earn shards');
  const missionsAfterFirst = deps.missions.length;

  const second = await finishSession(deps, USER, input);
  assert.equal(second.outcome.duplicate, true);
  assert.equal(second.outcome.score, first.outcome.score);
  assert.equal(second.profile.inventory.fairyShard, first.profile.inventory.fairyShard);
  assert.equal(deps.missions.length, missionsAfterFirst);

  // Two submits racing: only one receipt can be reserved.
  const deps2 = harness(NOON, createMemoryStore());
  const raced = await playToEnd(deps2, 'endless', 'bestScore');
  const raceInput = { sessionId: raced.session.sessionId, from: 0, actions: raced.actions, clientScore: raced.state.score };
  const results = await Promise.allSettled([finishSession(deps2, USER, raceInput), finishSession(deps2, USER, raceInput)]);
  const paid = results.filter((r) => r.status === 'fulfilled' && !r.value.outcome.duplicate);
  assert.equal(paid.length, 1, 'exactly one submit is paid');
  for (const r of results) {
    if (r.status === 'rejected') assert.ok(r.reason instanceof GameRuleError, 'the loser is told the game is being saved');
  }
  const profile = await loadProfile(deps2.store, USER);
  assert.equal(profile.inventory.fairyShard, raced.state.score >= 150 ? Math.min(12, Math.floor(raced.state.score / 150)) : 0);
  assert.ok(deps2.store.hashes.get(resultsKey(USER))?.has(raced.session.sessionId));
});

test('a stage attempt costs one heart and hearts refill every 30 minutes', async () => {
  const deps = harness();
  for (let i = 0; i < MAX_HEARTS; i += 1) await startSession(deps, USER, 'stages', 'standard');
  assert.equal((await loadProfile(deps.store, USER)).stamina.hearts, 0);
  await rejectsRule(startSession(deps, USER, 'stages', 'standard'), /out of hearts.*Next heart in 30m/);

  // Daily and Endless never need hearts.
  await startSession(deps, USER, 'daily', 'standard');
  await startSession(deps, USER, 'endless', 'standard');

  const later = at(deps, new Date(NOON.getTime() + HEART_REGEN_MS + 1000));
  const { profile } = await startSession(later, USER, 'stages', 'standard');
  assert.equal(profile.stamina.hearts, 0, 'the refilled heart was spent');
});

test('stamina items restore hearts but not past the maximum', async () => {
  const deps = harness();
  await giveItems(deps, { staminaOne: 1, staminaFive: 1 });
  await rejectsRule(applyStaminaItem(deps.store, USER, 'staminaOne', NOON), /already full/);
  for (let i = 0; i < 3; i += 1) await startSession(deps, USER, 'stages', 'standard');
  let profile = await applyStaminaItem(deps.store, USER, 'staminaOne', NOON);
  assert.equal(profile.stamina.hearts, 3);
  assert.equal(profile.inventory.staminaOne, 0);
  profile = await applyStaminaItem(deps.store, USER, 'staminaFive', NOON);
  assert.equal(profile.stamina.hearts, MAX_HEARTS);
  await rejectsRule(applyStaminaItem(deps.store, USER, 'staminaOne', NOON), /none of those left/);
  await rejectsRule(applyStaminaItem(deps.store, USER, 'bomb', NOON), /doesn't restore hearts/);
});

test('clearing the next stage advances progress once and pays the stage bonus', async () => {
  const deps = harness();
  const { session, actions, state } = await playToEnd(deps, 'stages', 'bestScore');
  assert.equal(session.setup.stage, 1);
  assert.equal(state.status, 'won', `stage 1 (goal ${STAGES[0]?.target}) should be winnable by the test bot`);
  const { outcome, profile } = await finishSession(deps, USER, { sessionId: session.sessionId, from: 0, actions, clientScore: state.score });
  assert.equal(outcome.newStageCleared, true);
  assert.equal(profile.records.stagesCleared, 1);
  assert.equal(outcome.shards, Math.min(12, Math.floor(state.score / 150)) + 3);
  assert.deepEqual(deps.missions.at(-1), ['stagesCleared', 1]);

  const next = await startSession(deps, USER, 'stages', 'standard');
  assert.equal(next.session.setup.stage, 2);
});
