import type { FairyId, GameMode, ItemId, MissionScope, ThemeId } from './game';
import type { MotionSetting, PlayerSnapshot } from './player';
import type { LoggedAction, PowerCounts, PowerItem, SessionSetup } from './puzzle/session';

// ---------- requests ----------

export type SetThemeRequest = { themeId: ThemeId };
export type SettingsRequest = { sound: boolean; motion: MotionSetting };
export type FairyRequest = { fairyId: FairyId };
export type ClaimMissionRequest = { missionId: string };
export type ClaimAllRequest = { scope: MissionScope };
export type UseStaminaRequest = { itemId: ItemId };

export type StartGameRequest = { mode: GameMode };
/** Actions are append-only: `from` is how many the server already has. */
export type SyncGameRequest = { sessionId: string; from: number; actions: LoggedAction[]; themeId: ThemeId };
export type GameItemRequest = { sessionId: string; itemId: PowerItem };
export type FinishGameRequest = {
  sessionId: string;
  from: number;
  actions: LoggedAction[];
  /** What the client shows. Only used to detect tampering; never trusted. */
  clientScore: number;
};

// ---------- payloads ----------

/** Everything needed to rebuild a game exactly (by replaying its actions). */
export type GameSession = {
  sessionId: string;
  setup: SessionSetup;
  actions: LoggedAction[];
  /** Power-ups paid for in this session. */
  spent: PowerCounts;
  themeId: ThemeId;
};

/** Server-computed result of a finished game. */
export type GameOutcome = {
  sessionId: string;
  mode: GameMode;
  stage: number | null;
  score: number;
  linesCleared: number;
  maxCombo: number;
  piecesPlaced: number;
  won: boolean;
  newBest: boolean;
  newStageCleared: boolean;
  shards: number;
  /** True when this result had already been saved (a repeated submit). */
  duplicate: boolean;
};

// ---------- responses ----------

export type ApiSuccess = {
  status: 'ok';
  snapshot: PlayerSnapshot;
  /** Short friendly line for a toast, e.g. "Kiro joined your garden!" */
  message?: string;
  session?: GameSession;
  outcome?: GameOutcome;
};

export type ApiError = {
  status: 'error';
  message: string;
};

export type ApiResponse = ApiSuccess | ApiError;

/** Autosave reply: how many actions the server holds now. */
export type SyncResponse =
  | { status: 'ok'; synced: number }
  | { status: 'error'; message: string; synced?: number };

export const API_ROUTES = {
  player: '/api/player',
  setTheme: '/api/player/theme',
  settings: '/api/player/settings',
  equipFairy: '/api/fairies/equip',
  unlockFairy: '/api/fairies/unlock',
  claimMission: '/api/missions/claim',
  claimAll: '/api/missions/claim-all',
  useStamina: '/api/stamina/use',
  startGame: '/api/game/start',
  resumeGame: '/api/game/resume',
  syncGame: '/api/game/sync',
  gameItem: '/api/game/item',
  finishGame: '/api/game/finish',
} as const;
