import { BOARD_SIZE, canPlace } from '../../src/shared/puzzle/board';
import type { GameState } from '../../src/shared/puzzle/game';
import { getShape } from '../../src/shared/puzzle/shapes';
import { stepGame, type LoggedAction } from '../../src/shared/puzzle/session';

type Placement = Extract<LoggedAction, { type: 'place' }>;

/** Every legal placement for the current tray. */
export const legalPlacements = (state: GameState): Placement[] => {
  const moves: Placement[] = [];
  state.tray.forEach((piece, slot) => {
    if (!piece) return;
    const shape = getShape(piece.shapeId);
    for (let row = 0; row < BOARD_SIZE; row += 1) {
      for (let col = 0; col < BOARD_SIZE; col += 1) {
        if (canPlace(state.board, shape, row, col)) moves.push({ type: 'place', slot, row, col });
      }
    }
  });
  return moves;
};

/** A placement that is NOT legal (an occupied or out-of-room spot), if one exists. */
export const illegalPlacement = (state: GameState): Placement | null => {
  for (const [slot, piece] of state.tray.entries()) {
    if (!piece) continue;
    const shape = getShape(piece.shapeId);
    for (let row = 0; row < BOARD_SIZE; row += 1) {
      for (let col = 0; col < BOARD_SIZE; col += 1) {
        if (!canPlace(state.board, shape, row, col)) return { type: 'place', slot, row, col };
      }
    }
  }
  return null;
};

export type Policy = 'firstFit' | 'bestScore';

/** Plays until the game ends (or `maxMoves`), returning the log and final state. */
export const autoplay = (start: GameState, policy: Policy, maxMoves = 2000) => {
  let state = start;
  const actions: LoggedAction[] = [];
  while (state.status === 'playing' && actions.length < maxMoves) {
    const moves = legalPlacements(state);
    let chosen = moves[0];
    if (!chosen) break;
    if (policy === 'bestScore') {
      let best = -1;
      for (const move of moves) {
        const step = stepGame(state, move);
        if (step.ok && step.state.score > best) {
          best = step.state.score;
          chosen = move;
        }
      }
    }
    const step = stepGame(state, chosen);
    if (!step.ok) throw new Error(`autoplay produced an illegal move: ${step.reason}`);
    state = step.state;
    actions.push(chosen);
  }
  return { state, actions };
};
