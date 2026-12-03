import { STAGE_COUNT, type FairyId } from '../game';
import { BOARD_SIZE, EMPTY, cellIndex, emptyBoard, fullLines, lineCount } from './board';
import { BASE_COMBO_GRACE, DEFAULT_RULES, PIECE_KINDS, type GameRules } from './game';
import { hashSeed, nextInt } from './rng';

// ---------- stages ----------

export type StageDefinition = {
  number: number;
  /** Reach this score to clear the stage. */
  target: number;
  /** Blocks already on the board when the stage starts. */
  prefill: number;
};

export const STAGES: readonly StageDefinition[] = Array.from({ length: STAGE_COUNT }, (_, i) => ({
  number: i + 1,
  target: 150 + i * 100,
  prefill: Math.min(4 + i * 2, 24),
}));

export const stageAt = (number: number): StageDefinition =>
  STAGES[Math.min(Math.max(number, 1), STAGE_COUNT) - 1] ?? { number: 1, target: 150, prefill: 4 };

/** Next stage to play: the first uncleared one (replays the last when all are done). */
export const nextStageNumber = (stagesCleared: number) => Math.min(stagesCleared + 1, STAGE_COUNT);

/** Seeded scatter of blocks that never completes a line on its own. */
export const stageBoard = (stage: StageDefinition): number[] => {
  const board = emptyBoard();
  let rng = hashSeed(`pixel-bloom-stage-${stage.number}`);
  let placed = 0;
  for (let attempt = 0; attempt < 400 && placed < stage.prefill; attempt += 1) {
    const [row, afterRow] = nextInt(rng, BOARD_SIZE);
    const [col, afterCol] = nextInt(afterRow, BOARD_SIZE);
    const [kind, afterKind] = nextInt(afterCol, PIECE_KINDS);
    rng = afterKind;
    const index = cellIndex(row, col);
    if (board[index] !== EMPTY) continue;
    board[index] = kind;
    if (lineCount(fullLines(board)) > 0) board[index] = EMPTY;
    else placed += 1;
  }
  return board;
};

// ---------- fairy perks ----------

export const rulesForFairy = (fairy: FairyId): GameRules => {
  switch (fairy) {
    case 'haya':
      return { ...DEFAULT_RULES, scoreMultiplier: 1.03 };
    case 'kiro':
      return { ...DEFAULT_RULES, comboGrace: BASE_COMBO_GRACE + 1 };
    case 'darya':
      return { ...DEFAULT_RULES, lineMultiplier: 1.05 };
    case 'glam':
      return { ...DEFAULT_RULES };
  }
};

export const SCORE_BOOST_MULTIPLIER = 1.5;

// ---------- seeds ----------

/** Everyone shares the same Daily puzzle: its seed comes from the UTC date. */
export const dailySeed = (dateKey: string) => hashSeed(`pixel-bloom-daily-${dateKey}`);

// ---------- rewards ----------

export const MAX_SHARDS_PER_GAME = 12;
export const STAGE_CLEAR_BONUS = 3;

/** Fairy Shards earned for a finished game (Glam adds 10%). */
export const shardsForGame = (score: number, fairy: FairyId, newStageCleared: boolean): number => {
  const base = Math.min(MAX_SHARDS_PER_GAME, Math.floor(Math.max(0, score) / 150));
  // +10%, rounded up so the perk is always felt.
  const withPerk = fairy === 'glam' ? Math.ceil(base * 1.1) : base;
  return withPerk + (newStageCleared ? STAGE_CLEAR_BONUS : 0);
};
