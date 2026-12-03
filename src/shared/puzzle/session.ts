// A game session is a server-issued setup (mode, seed, fairy, stage) plus the
// ordered list of actions the player took. Replaying the actions through the
// shared engine reproduces the exact game, which is how saved games are
// restored and how the server checks every result instead of trusting it.
import { STAGE_COUNT, isGameMode, type FairyId, type GameMode } from '../game';
import { isFairyId, isRecord } from '../player';
import { BOARD_SIZE } from './board';
import { TRAY_SIZE, createGame, gameReducer, type GameAction, type GameState } from './game';
import { SCORE_BOOST_MULTIPLIER, rulesForFairy, stageAt, stageBoard } from './modes';

// ---------- setup ----------

export type SessionSetup = {
  mode: GameMode;
  /** Equipped fairy when the game started; its perk lasts the whole game. */
  fairy: FairyId;
  /** Deal seed (server-generated; the Daily seed is derived from its date). */
  seed: number;
  /** Stage number in Stages mode, otherwise null. */
  stage: number | null;
  /** UTC day the game started (YYYY-MM-DD). */
  dateKey: string;
};

/** Builds the starting position for a session. */
export const createSessionGame = (setup: SessionSetup): GameState => {
  const rules = rulesForFairy(setup.fairy);
  if (setup.mode === 'stages') {
    const stage = stageAt(setup.stage ?? 1);
    return createGame(setup.seed, { ...rules, targetScore: stage.target }, stageBoard(stage));
  }
  return createGame(setup.seed, rules);
};

// ---------- actions ----------

/** In-game power-ups; each use spends one item from the inventory. */
export const POWER_ITEMS = ['swap', 'bomb', 'lineBomb', 'undo', 'scoreBoost'] as const;
export type PowerItem = (typeof POWER_ITEMS)[number];
export type PowerCounts = Record<PowerItem, number>;

export const emptyPowerCounts = (): PowerCounts => ({ swap: 0, bomb: 0, lineBomb: 0, undo: 0, scoreBoost: 0 });

export const isPowerItem = (value: unknown): value is PowerItem => POWER_ITEMS.some((id) => id === value);

/** One recorded player action (Score Boost's multiplier is fixed by the rules). */
export type LoggedAction =
  | { type: 'place'; slot: number; row: number; col: number }
  | { type: 'swap' }
  | { type: 'bomb'; row: number; col: number }
  | { type: 'lineBomb'; axis: 'row' | 'col'; index: number }
  | { type: 'undo' }
  | { type: 'boost' };

/** Upper bound on a session's log so replays stay cheap. */
export const MAX_ACTIONS = 4000;

/** Power-up item each action spends, if any. */
export const powerItemFor = (action: LoggedAction): PowerItem | null => {
  switch (action.type) {
    case 'place':
      return null;
    case 'boost':
      return 'scoreBoost';
    default:
      return action.type;
  }
};

const toGameAction = (action: LoggedAction): GameAction =>
  action.type === 'boost' ? { type: 'boost', multiplier: SCORE_BOOST_MULTIPLIER } : action;

const isIndex = (value: unknown, size: number): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0 && value < size;

/** Strictly validates one action from untrusted JSON. */
export const parseAction = (raw: unknown): LoggedAction | null => {
  if (!isRecord(raw)) return null;
  switch (raw.type) {
    case 'place': {
      const { slot, row, col } = raw;
      // Anchors may sit above/left of the board only if the shape allows it, which canPlace rejects anyway.
      if (!isIndex(slot, TRAY_SIZE) || !isIndex(row, BOARD_SIZE) || !isIndex(col, BOARD_SIZE)) return null;
      return { type: 'place', slot, row, col };
    }
    case 'bomb': {
      const { row, col } = raw;
      if (!isIndex(row, BOARD_SIZE) || !isIndex(col, BOARD_SIZE)) return null;
      return { type: 'bomb', row, col };
    }
    case 'lineBomb': {
      const { axis, index } = raw;
      if ((axis !== 'row' && axis !== 'col') || !isIndex(index, BOARD_SIZE)) return null;
      return { type: 'lineBomb', axis, index };
    }
    case 'swap':
      return { type: 'swap' };
    case 'undo':
      return { type: 'undo' };
    case 'boost':
      return { type: 'boost' };
    default:
      return null;
  }
};

/** Parses a whole list; any bad entry rejects the list. */
export const parseActions = (raw: unknown, max = MAX_ACTIONS): LoggedAction[] | null => {
  if (!Array.isArray(raw) || raw.length > max) return null;
  const actions: LoggedAction[] = [];
  for (const entry of raw) {
    const action = parseAction(entry);
    if (!action) return null;
    actions.push(action);
  }
  return actions;
};

export type StepResult = { ok: true; state: GameState } | { ok: false; reason: string };

/**
 * Applies one action and says whether it was legal. Illegal actions (a piece
 * that doesn't fit, undo with nothing to undo, a second boost…) are rejected
 * rather than silently ignored, so a tampered log can't slip through.
 */
export const stepGame = (state: GameState, action: LoggedAction): StepResult => {
  if (state.status === 'won') return { ok: false, reason: 'The game is already won' };
  switch (action.type) {
    case 'place': {
      if (state.status !== 'playing') return { ok: false, reason: 'No moves left' };
      const next = gameReducer(state, toGameAction(action));
      return next === state ? { ok: false, reason: "That piece doesn't fit there" } : { ok: true, state: next };
    }
    case 'undo':
      if (!state.previous) return { ok: false, reason: 'Nothing to undo' };
      return { ok: true, state: gameReducer(state, toGameAction(action)) };
    case 'boost': {
      const next = gameReducer(state, toGameAction(action));
      return next === state ? { ok: false, reason: 'Score Boost only works before your first move' } : { ok: true, state: next };
    }
    default:
      return { ok: true, state: gameReducer(state, toGameAction(action)) };
  }
};

export type ReplayResult =
  | { ok: true; state: GameState; used: PowerCounts }
  | { ok: false; index: number; reason: string };

/** Replays a full log from the session's starting position. */
export const replayGame = (setup: SessionSetup, actions: readonly LoggedAction[]): ReplayResult => {
  let state = createSessionGame(setup);
  const used = emptyPowerCounts();
  for (const [index, action] of actions.entries()) {
    const step = stepGame(state, action);
    if (!step.ok) return { ok: false, index, reason: step.reason };
    state = step.state;
    const item = powerItemFor(action);
    if (item) used[item] += 1;
  }
  return { ok: true, state, used };
};

/** Every power-up used must have been paid for on the server. */
export const unpaidPowerUp = (used: PowerCounts, spent: PowerCounts): PowerItem | null =>
  POWER_ITEMS.find((item) => used[item] > spent[item]) ?? null;

// ---------- parsing stored sessions ----------

export const parseSetup = (raw: unknown): SessionSetup | null => {
  if (!isRecord(raw)) return null;
  const { mode, fairy, seed, stage, dateKey } = raw;
  if (!isGameMode(mode) || !isFairyId(fairy) || typeof seed !== 'number' || !Number.isInteger(seed)) return null;
  if (typeof dateKey !== 'string') return null;
  if (mode === 'stages') {
    if (typeof stage !== 'number' || !Number.isInteger(stage) || stage < 1 || stage > STAGE_COUNT) return null;
    return { mode, fairy, seed, stage, dateKey };
  }
  return { mode, fairy, seed, stage: null, dateKey };
};

export const parsePowerCounts = (raw: unknown): PowerCounts => {
  const counts = emptyPowerCounts();
  if (!isRecord(raw)) return counts;
  for (const item of POWER_ITEMS) {
    const value = raw[item];
    if (typeof value === 'number' && Number.isInteger(value) && value > 0) counts[item] = value;
  }
  return counts;
};
