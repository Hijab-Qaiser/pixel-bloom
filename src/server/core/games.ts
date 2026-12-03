// Server-authoritative game sessions.
//
// The server issues every session (id + seed), stores the player's action log
// as an autosave, and on finish replays that log with the shared engine to
// compute score, records, rewards and mission progress itself. Client scores
// are never trusted; rewards are granted at most once per session.
import { STAGE_COUNT, isGameMode, type GameMode, type ItemId, type ThemeId } from '../../shared/game';
import type { GameOutcome, GameSession } from '../../shared/api';
import type { MissionMetric } from '../../shared/missions';
import { isRecord, isThemeId, type PlayerProfile, type SavedGameSummary } from '../../shared/player';
import type { GameStatus } from '../../shared/puzzle/game';
import { dailySeed, nextStageNumber, shardsForGame } from '../../shared/puzzle/modes';
import {
  MAX_ACTIONS,
  emptyPowerCounts,
  parseActions,
  parsePowerCounts,
  parseSetup,
  replayGame,
  unpaidPowerUp,
  type LoggedAction,
  type PowerItem,
  type SessionSetup,
} from '../../shared/puzzle/session';
import { MAX_HEARTS, addHearts, nextHeartAt, spendHeart } from '../../shared/stamina';
import { dayKey, formatTimeLeft } from '../../shared/time';
import { ProfileRuleError, loadProfile, updateProfile } from './player';
import { readJson, type KvStore } from './store';

const DAY_SECONDS = 86_400;
/** Unfinished games are kept for two weeks. */
export const SESSION_TTL_SECONDS = 14 * DAY_SECONDS;
/** Finished-game receipts (for duplicate detection) are kept for a month. */
export const RESULT_TTL_SECONDS = 30 * DAY_SECONDS;

export const sessionKey = (userId: string) => `pb:player:${userId}:session`;
export const resultsKey = (userId: string) => `pb:player:${userId}:results`;

/** Something about the game request breaks the rules (bad move, unpaid power-up…). */
export class GameRuleError extends ProfileRuleError {}

/** The client and server disagree on how many actions are saved. */
export class SyncMismatchError extends GameRuleError {
  readonly synced: number;
  constructor(synced: number) {
    super('Your game is out of sync — resyncing');
    this.synced = synced;
  }
}

export type GameDeps = {
  store: KvStore;
  now: Date;
  /** Fresh session id. */
  newId: () => string;
  /** Random 32-bit seed. */
  newSeed: () => number;
  /** Records server-validated mission progress. */
  recordMission: (metric: MissionMetric, value: number) => Promise<void>;
};

// ---------- stored sessions ----------

export type StoredSession = GameSession & {
  createdAt: string;
  updatedAt: string;
  score: number;
  piecesPlaced: number;
  status: GameStatus;
};

const toCount = (value: unknown) => (typeof value === 'number' && Number.isInteger(value) && value >= 0 ? value : 0);

export const parseStoredSession = (raw: unknown): StoredSession | null => {
  if (!isRecord(raw) || typeof raw.sessionId !== 'string') return null;
  const setup = parseSetup(raw.setup);
  const actions = parseActions(raw.actions);
  if (!setup || !actions) return null;
  const status = raw.status === 'over' || raw.status === 'won' ? raw.status : 'playing';
  return {
    sessionId: raw.sessionId,
    setup,
    actions,
    spent: parsePowerCounts(raw.spent),
    themeId: isThemeId(raw.themeId) ? raw.themeId : 'standard',
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : new Date(0).toISOString(),
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : new Date(0).toISOString(),
    score: toCount(raw.score),
    piecesPlaced: toCount(raw.piecesPlaced),
    status,
  };
};

export const toGameSession = (session: StoredSession): GameSession => ({
  sessionId: session.sessionId,
  setup: session.setup,
  actions: session.actions,
  spent: session.spent,
  themeId: session.themeId,
});

/** A Daily from an earlier day can't be resumed as today's challenge. */
export const isExpiredSession = (session: StoredSession, now: Date) =>
  session.setup.mode === 'daily' && session.setup.dateKey !== dayKey(now);

export const summarizeSession = (session: StoredSession): SavedGameSummary => ({
  sessionId: session.sessionId,
  mode: session.setup.mode,
  stage: session.setup.stage,
  dateKey: session.setup.dateKey,
  score: session.score,
  piecesPlaced: session.piecesPlaced,
  updatedAt: session.updatedAt,
});

const readSession = async (store: KvStore, userId: string) =>
  parseStoredSession(readJson(await store.get(sessionKey(userId))));

/** The player's resumable game, if any. Expired Dailies are discarded. */
export const loadActiveSession = async (deps: GameDeps, userId: string): Promise<StoredSession | null> => {
  const session = await readSession(deps.store, userId);
  if (!session) return null;
  if (isExpiredSession(session, deps.now)) {
    await deps.store.del(sessionKey(userId));
    return null;
  }
  return session;
};

// ---------- starting ----------

const heartWait = (profile: PlayerProfile, now: Date) => {
  const next = nextHeartAt(profile.stamina, now.getTime());
  return next === null ? '' : ` Next heart in ${formatTimeLeft(new Date(next), now)}.`;
};

/** Creates a new session, replacing any saved game. Stages cost one heart. */
export const startSession = async (deps: GameDeps, userId: string, mode: GameMode, themeId: ThemeId) => {
  const { store, now } = deps;
  const today = dayKey(now);
  let profile = await loadProfile(store, userId);

  if (mode === 'stages') {
    profile = await updateProfile(store, userId, (p) => {
      const next = spendHeart(p.stamina, now.getTime());
      if (!next) throw new GameRuleError(`You're out of hearts.${heartWait(p, now)}`);
      p.stamina = next;
    });
  }

  const setup: SessionSetup = {
    mode,
    fairy: profile.equippedFairy,
    seed: mode === 'daily' ? dailySeed(today) : deps.newSeed(),
    stage: mode === 'stages' ? nextStageNumber(profile.records.stagesCleared) : null,
    dateKey: today,
  };
  const replay = replayGame(setup, []);
  const stamp = now.toISOString();
  const session: StoredSession = {
    sessionId: deps.newId(),
    setup,
    actions: [],
    spent: emptyPowerCounts(),
    themeId,
    createdAt: stamp,
    updatedAt: stamp,
    score: 0,
    piecesPlaced: 0,
    status: replay.ok ? replay.state.status : 'playing',
  };
  await store.set(sessionKey(userId), JSON.stringify(session), SESSION_TTL_SECONDS);
  return { session, profile };
};

// ---------- autosave ----------

const sameAction = (a: LoggedAction, b: LoggedAction) => JSON.stringify(a) === JSON.stringify(b);

/**
 * Appends `incoming` (which starts at index `from`) to the saved log. Retried
 * or overlapping uploads are fine as long as they agree with what is saved;
 * history can never be rewritten.
 */
export const mergeActions = (saved: readonly LoggedAction[], from: number, incoming: readonly LoggedAction[]): LoggedAction[] => {
  if (!Number.isInteger(from) || from < 0 || from > saved.length) throw new SyncMismatchError(saved.length);
  const overlap = Math.min(saved.length - from, incoming.length);
  for (let i = 0; i < overlap; i += 1) {
    const savedAction = saved[from + i];
    const incomingAction = incoming[i];
    if (!savedAction || !incomingAction || !sameAction(savedAction, incomingAction)) {
      throw new GameRuleError('Saved moves cannot be changed');
    }
  }
  const merged = [...saved, ...incoming.slice(overlap)];
  if (merged.length > MAX_ACTIONS) throw new GameRuleError('This game is too long to save');
  return merged;
};

/** Replays and checks a log; throws a GameRuleError on any illegal or unpaid move. */
const validate = (session: StoredSession, actions: readonly LoggedAction[]) => {
  const replay = replayGame(session.setup, actions);
  if (!replay.ok) throw new GameRuleError(`Move ${replay.index + 1} was rejected: ${replay.reason}`);
  const unpaid = unpaidPowerUp(replay.used, session.spent);
  if (unpaid) throw new GameRuleError(`A ${unpaid} power-up was used without being spent`);
  return replay.state;
};

const requireSession = (raw: string | undefined, sessionId: string) => {
  const session = parseStoredSession(readJson(raw));
  if (!session || session.sessionId !== sessionId) throw new GameRuleError('That game is no longer active');
  return session;
};

export type SyncInput = { sessionId: string; from: number; actions: unknown; themeId: unknown };

/** Autosave: validates and appends new actions. Resolves the saved count. */
export const syncSession = async (deps: GameDeps, userId: string, input: SyncInput): Promise<number> => {
  const incoming = parseActions(input.actions);
  if (!incoming) throw new GameRuleError('Those moves look wilted');
  return deps.store.update(sessionKey(userId), (raw) => {
    const session = requireSession(raw, input.sessionId);
    const actions = mergeActions(session.actions, input.from, incoming);
    const state = validate(session, actions);
    const next: StoredSession = {
      ...session,
      actions,
      themeId: isThemeId(input.themeId) ? input.themeId : session.themeId,
      updatedAt: deps.now.toISOString(),
      score: state.score,
      piecesPlaced: state.piecesPlaced,
      status: state.status,
    };
    return { next: JSON.stringify(next), result: actions.length, ttlSeconds: SESSION_TTL_SECONDS };
  });
};

// ---------- power-ups ----------

/**
 * Spends one power-up from the inventory and records it on the session, so the
 * replay can check that every power-up used was paid for.
 */
export const spendGameItem = async (deps: GameDeps, userId: string, sessionId: string, item: PowerItem) => {
  const { store } = deps;
  const session = requireSession(await store.get(sessionKey(userId)), sessionId);
  if (session.status === 'won') throw new GameRuleError('This game is already won');
  if (item === 'scoreBoost' && (session.spent.scoreBoost > 0 || session.piecesPlaced > 0 || session.actions.length > 0)) {
    throw new GameRuleError('Score Boost only works before your first move');
  }

  const profile = await updateProfile(store, userId, (p) => {
    if (p.inventory[item] <= 0) throw new GameRuleError('You have none of those left');
    p.inventory[item] -= 1;
  });
  try {
    await store.update(sessionKey(userId), (raw) => {
      const current = requireSession(raw, sessionId);
      const next: StoredSession = {
        ...current,
        spent: { ...current.spent, [item]: current.spent[item] + 1 },
        updatedAt: deps.now.toISOString(),
      };
      return { next: JSON.stringify(next), result: null, ttlSeconds: SESSION_TTL_SECONDS };
    });
  } catch (error) {
    // The game vanished between the two writes: give the item back.
    await updateProfile(store, userId, (p) => {
      p.inventory[item] += 1;
    });
    throw error;
  }
  return profile;
};

// ---------- finishing ----------

export type FinishInput = { sessionId: string; from: number; actions: unknown; clientScore: unknown };

const PENDING = 'pending';

const parseOutcome = (raw: string | undefined): GameOutcome | null => {
  const value = readJson(raw);
  if (!isRecord(value) || typeof value.sessionId !== 'string' || !isGameMode(value.mode)) return null;
  const num = (field: unknown) => (typeof field === 'number' && Number.isFinite(field) ? field : 0);
  return {
    sessionId: value.sessionId,
    mode: value.mode,
    stage: typeof value.stage === 'number' ? value.stage : null,
    score: num(value.score),
    linesCleared: num(value.linesCleared),
    maxCombo: num(value.maxCombo),
    piecesPlaced: num(value.piecesPlaced),
    won: value.won === true,
    newBest: value.newBest === true,
    newStageCleared: value.newStageCleared === true,
    shards: num(value.shards),
    duplicate: true,
  };
};

/**
 * Finishes a game: merges the last moves, replays everything, and grants
 * records, shards and mission progress exactly once.
 */
export const finishSession = async (
  deps: GameDeps,
  userId: string,
  input: FinishInput
): Promise<{ outcome: GameOutcome; profile: PlayerProfile }> => {
  const { store, now } = deps;
  const receipts = resultsKey(userId);

  // A repeated submit gets the original receipt and no second reward.
  const previous = await store.hGet(receipts, input.sessionId);
  if (previous !== undefined) {
    const outcome = parseOutcome(previous);
    if (!outcome) throw new GameRuleError('This game is already being saved');
    return { outcome, profile: await loadProfile(store, userId) };
  }

  const incoming = parseActions(input.actions);
  if (!incoming) throw new GameRuleError('Those moves look wilted');
  const session = requireSession(await store.get(sessionKey(userId)), input.sessionId);
  const actions = mergeActions(session.actions, input.from, incoming);
  const state = validate(session, actions);
  if (state.status === 'playing') throw new GameRuleError("This game isn't over yet");
  if (typeof input.clientScore !== 'number' || input.clientScore !== state.score) {
    throw new GameRuleError("That score doesn't match the moves played — result rejected");
  }

  // Reserve the receipt first: only one request can win this.
  if (!(await store.hSetNX(receipts, input.sessionId, PENDING))) {
    const outcome = parseOutcome(await store.hGet(receipts, input.sessionId));
    if (!outcome) throw new GameRuleError('This game is already being saved');
    return { outcome, profile: await loadProfile(store, userId) };
  }

  const { setup } = session;
  const today = dayKey(now);
  const won = state.status === 'won';
  let newBest = false;
  let newStageCleared = false;
  let firstDailyToday = false;
  let shards = 0;

  let profile: PlayerProfile;
  try {
    profile = await updateProfile(store, userId, (p) => {
      // Reset per attempt: the transaction may retry this mutation.
      newBest = false;
      newStageCleared = false;
      firstDailyToday = false;
      if (setup.mode === 'endless') {
        newBest = state.score > p.records.endlessBest;
        p.records.endlessBest = Math.max(p.records.endlessBest, state.score);
      } else if (setup.mode === 'daily' && setup.dateKey === today) {
        const todays = p.records.dailyBest?.dateKey === today ? p.records.dailyBest : null;
        firstDailyToday = todays === null;
        newBest = state.score > (todays?.score ?? 0);
        p.records.dailyBest = { dateKey: today, score: Math.max(todays?.score ?? 0, state.score) };
      } else if (setup.mode === 'stages' && won && setup.stage !== null) {
        // Only the next uncleared stage counts.
        if (setup.stage === nextStageNumber(p.records.stagesCleared) && p.records.stagesCleared < STAGE_COUNT) {
          p.records.stagesCleared += 1;
          newStageCleared = true;
        }
      }
      // The fairy's perk is the one equipped when the game started.
      shards = shardsForGame(state.score, setup.fairy, newStageCleared);
      p.inventory.fairyShard += shards;
    });
  } catch (error) {
    await store.hDel(receipts, input.sessionId);
    throw error;
  }

  const outcome: GameOutcome = {
    sessionId: session.sessionId,
    mode: setup.mode,
    stage: setup.stage,
    score: state.score,
    linesCleared: state.linesCleared,
    maxCombo: state.maxCombo,
    piecesPlaced: state.piecesPlaced,
    won,
    newBest,
    newStageCleared,
    shards,
    duplicate: false,
  };
  await store.hSet(receipts, input.sessionId, JSON.stringify(outcome));
  await store.expire(receipts, RESULT_TTL_SECONDS);

  // Clear the autosave unless a newer game already replaced it.
  await store.update(sessionKey(userId), (raw) => {
    const current = parseStoredSession(readJson(raw));
    return current && current.sessionId !== session.sessionId
      ? { next: raw ?? null, result: null, ttlSeconds: SESSION_TTL_SECONDS }
      : { next: null, result: null };
  });

  await deps.recordMission('gamesPlayed', 1);
  await deps.recordMission('linesCleared', state.linesCleared);
  if (setup.mode === 'endless') await deps.recordMission('endlessBestScore', state.score);
  if (firstDailyToday) await deps.recordMission('dailyChallengesCompleted', 1);
  if (newStageCleared) await deps.recordMission('stagesCleared', 1);

  return { outcome, profile };
};

export const describeOutcome = (outcome: GameOutcome) => {
  const parts = [
    outcome.duplicate
      ? 'Already saved'
      : outcome.newStageCleared
        ? 'Stage cleared!'
        : outcome.newBest && outcome.score > 0
          ? 'New personal best!'
          : 'Game saved',
    !outcome.duplicate && outcome.shards > 0 ? `+${outcome.shards} Fairy Shard${outcome.shards === 1 ? '' : 's'}` : '',
  ];
  return parts.filter(Boolean).join(' · ');
};

// ---------- stamina items ----------

const STAMINA_AMOUNT: Partial<Record<ItemId, number>> = { staminaOne: 1, staminaFive: 5 };

/** Uses Stamina +1 / +5 from the inventory. */
export const applyStaminaItem = async (store: KvStore, userId: string, itemId: ItemId, now: Date) => {
  const amount = STAMINA_AMOUNT[itemId];
  if (amount === undefined) throw new GameRuleError("That item doesn't restore hearts");
  return updateProfile(store, userId, (p) => {
    if (p.inventory[itemId] <= 0) throw new GameRuleError('You have none of those left');
    const settled = addHearts(p.stamina, 0, now.getTime());
    if (settled.hearts >= MAX_HEARTS) throw new GameRuleError('Your hearts are already full');
    p.inventory[itemId] -= 1;
    p.stamina = addHearts(p.stamina, amount, now.getTime());
  });
};
