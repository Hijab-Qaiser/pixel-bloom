import {
  bombCells,
  canPlace,
  clearCells,
  emptyBoard,
  fitsAnywhere,
  fullLines,
  lineBombCells,
  lineCellSet,
  lineCount,
  placeShape,
  type Board,
  type ClearedCell,
} from './board';
import { nextInt, nextRandom } from './rng';
import { SHAPES, TOTAL_WEIGHT, getShape, type Shape } from './shapes';

/** Number of item types per theme; a piece's `kind` picks one of them. */
export const PIECE_KINDS = 8;
export const TRAY_SIZE = 3;

/** Non-clearing placements allowed before a combo ends. */
export const BASE_COMBO_GRACE = 3;
/** Combo multiplier cap, so long streaks stay exciting but fair. */
export const MAX_COMBO_MULTIPLIER = 8;

export type Piece = { id: number; shapeId: string; kind: number };

export type GameRules = {
  comboGrace: number;
  /** Applied to every point earned (Haya's perk, Score Boost). */
  scoreMultiplier: number;
  /** Applied to line-clear points (Darya's perk). */
  lineMultiplier: number;
  /** Stage goal; reaching it wins the game. */
  targetScore: number | null;
  /** Score Boost was applied (once per game, before the first placement). */
  boosted: boolean;
};

export const DEFAULT_RULES: GameRules = {
  comboGrace: BASE_COMBO_GRACE,
  scoreMultiplier: 1,
  lineMultiplier: 1,
  targetScore: null,
  boosted: false,
};

export type GameStatus = 'playing' | 'over' | 'won';

export type ClearEvent = {
  /** Increments on every clear so the UI can replay effects. */
  id: number;
  rows: number[];
  cols: number[];
  cells: ClearedCell[];
  points: number;
  combo: number;
};

/** Everything Undo needs to restore. */
export type GameCore = {
  board: number[];
  tray: (Piece | null)[];
  score: number;
  combo: number;
  graceLeft: number;
  maxCombo: number;
  linesCleared: number;
  piecesPlaced: number;
  rng: number;
  nextId: number;
  status: GameStatus;
  lastClear: ClearEvent | null;
};

export type GameState = GameCore & {
  rules: GameRules;
  /** One step of history for the Undo power-up. */
  previous: GameCore | null;
};

export type GameAction =
  | { type: 'place'; slot: number; row: number; col: number }
  | { type: 'swap' }
  | { type: 'bomb'; row: number; col: number }
  | { type: 'lineBomb'; axis: 'row' | 'col'; index: number }
  | { type: 'undo' }
  | { type: 'boost'; multiplier: number }
  | { type: 'reset'; state: GameState };

// ---------- dealing ----------

const pickShape = (rng: number): [Shape, number] => {
  const [value, next] = nextRandom(rng);
  let roll = value * TOTAL_WEIGHT;
  for (const s of SHAPES) {
    roll -= s.weight;
    if (roll < 0) return [s, next];
  }
  return [getShape('dot'), next];
};

const DEAL_ATTEMPTS = 8;

/**
 * Deals three pieces. Re-rolls a few times if none of them would fit, so a
 * fresh set is rarely an instant loss (but a crowded board can still end the game).
 */
export const dealTray = (board: Board, rng: number, nextId: number): { tray: Piece[]; rng: number; nextId: number } => {
  let state = rng;
  let tray: Piece[] = [];
  let id = nextId;
  for (let attempt = 0; attempt < DEAL_ATTEMPTS; attempt += 1) {
    tray = [];
    id = nextId;
    for (let i = 0; i < TRAY_SIZE; i += 1) {
      const [s, afterShape] = pickShape(state);
      const [kind, afterKind] = nextInt(afterShape, PIECE_KINDS);
      state = afterKind;
      tray.push({ id, shapeId: s.id, kind });
      id += 1;
    }
    if (tray.some((piece) => fitsAnywhere(board, getShape(piece.shapeId)))) break;
  }
  return { tray, rng: state, nextId: id };
};

// ---------- rules ----------

/** Line points before multipliers: rewards clearing several lines at once. */
export const linePoints = (lines: number) => 20 * lines * lines;

const hasMove = (core: GameCore) =>
  core.tray.some((piece) => piece !== null && fitsAnywhere(core.board, getShape(piece.shapeId)));

const settle = (core: GameCore, rules: GameRules): GameCore => {
  if (rules.targetScore !== null && core.score >= rules.targetScore) return { ...core, status: 'won' };
  return { ...core, status: hasMove(core) ? 'playing' : 'over' };
};

const coreOf = (state: GameState): GameCore => ({
  board: state.board,
  tray: state.tray,
  score: state.score,
  combo: state.combo,
  graceLeft: state.graceLeft,
  maxCombo: state.maxCombo,
  linesCleared: state.linesCleared,
  piecesPlaced: state.piecesPlaced,
  rng: state.rng,
  nextId: state.nextId,
  status: state.status,
  lastClear: state.lastClear,
});

export const createGame = (seed: number, rules: GameRules, startBoard?: Board): GameState => {
  const board = startBoard ? [...startBoard] : emptyBoard();
  const dealt = dealTray(board, seed, 1);
  const core: GameCore = {
    board,
    tray: dealt.tray,
    score: 0,
    combo: 0,
    graceLeft: 0,
    maxCombo: 0,
    linesCleared: 0,
    piecesPlaced: 0,
    rng: dealt.rng,
    nextId: dealt.nextId,
    status: 'playing',
    lastClear: null,
  };
  return { ...settle(core, rules), rules, previous: null };
};

const place = (state: GameState, slot: number, row: number, col: number): GameState => {
  const piece = state.tray[slot];
  if (state.status !== 'playing' || !piece) return state;
  const s = getShape(piece.shapeId);
  if (!canPlace(state.board, s, row, col)) return state;

  const { rules } = state;
  let board = placeShape(state.board, s, row, col, piece.kind);
  let points = s.cells.length;
  let { combo, graceLeft, linesCleared, lastClear } = state;

  const lines = fullLines(board);
  const cleared = lineCount(lines);
  if (cleared > 0) {
    combo += 1;
    graceLeft = rules.comboGrace;
    const linePts = Math.round(linePoints(cleared) * Math.min(combo, MAX_COMBO_MULTIPLIER) * rules.lineMultiplier);
    points += linePts;
    const result = clearCells(board, lineCellSet(lines));
    board = result.board;
    linesCleared += cleared;
    lastClear = {
      id: (lastClear?.id ?? 0) + 1,
      rows: lines.rows,
      cols: lines.cols,
      cells: result.cleared,
      points: Math.round(linePts * rules.scoreMultiplier),
      combo,
    };
  } else if (graceLeft > 0) {
    graceLeft -= 1;
  } else {
    combo = 0;
  }

  const tray = state.tray.map((p, i) => (i === slot ? null : p));
  let { rng, nextId } = state;
  let nextTray = tray;
  if (tray.every((p) => p === null)) {
    const dealt = dealTray(board, rng, nextId);
    nextTray = dealt.tray;
    rng = dealt.rng;
    nextId = dealt.nextId;
  }

  const core: GameCore = {
    board,
    tray: nextTray,
    score: state.score + Math.round(points * rules.scoreMultiplier),
    combo,
    graceLeft,
    maxCombo: Math.max(state.maxCombo, combo),
    linesCleared,
    piecesPlaced: state.piecesPlaced + 1,
    rng,
    nextId,
    status: 'playing',
    lastClear,
  };
  return { ...settle(core, rules), rules, previous: coreOf(state) };
};

/** Power-ups change the board without scoring and can't be undone. */
const applyPower = (state: GameState, update: (core: GameCore) => GameCore): GameState => {
  if (state.status === 'won') return state;
  const core = update(coreOf(state));
  return { ...settle(core, state.rules), rules: state.rules, previous: null };
};

export const gameReducer = (state: GameState, action: GameAction): GameState => {
  switch (action.type) {
    case 'place':
      return place(state, action.slot, action.row, action.col);
    case 'swap':
      return applyPower(state, (core) => {
        const dealt = dealTray(core.board, core.rng, core.nextId);
        return { ...core, tray: dealt.tray, rng: dealt.rng, nextId: dealt.nextId };
      });
    case 'bomb':
      return applyPower(state, (core) => ({ ...core, board: clearCells(core.board, bombCells(action.row, action.col)).board }));
    case 'lineBomb':
      return applyPower(state, (core) => ({
        ...core,
        board: clearCells(core.board, lineBombCells(action.axis, action.index)).board,
      }));
    case 'undo':
      // Drop the clear effect so an undone sparkle doesn't replay.
      return state.previous ? { ...state.previous, lastClear: null, rules: state.rules, previous: null } : state;
    case 'boost':
      if (state.rules.boosted || state.piecesPlaced > 0 || state.status !== 'playing') return state;
      return {
        ...state,
        rules: { ...state.rules, scoreMultiplier: state.rules.scoreMultiplier * action.multiplier, boosted: true },
      };
    case 'reset':
      return action.state;
  }
};
