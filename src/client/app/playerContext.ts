import { createContext, useContext } from 'react';
import type { FinishGameRequest, GameOutcome, GameSession } from '../../shared/api';
import type { FairyId, GameMode, ItemId, MissionScope, ThemeId } from '../../shared/game';
import type { PlayerSettings, PlayerSnapshot } from '../../shared/player';
import type { PowerItem } from '../../shared/puzzle/session';

export type PlayerState = {
  snapshot: PlayerSnapshot;
  /** First load still in flight. */
  loading: boolean;
  /** The server could not be reached; showing a local guest garden. */
  offline: boolean;
  /** A save is in progress (buttons should avoid double submits). */
  busy: boolean;
  /** Server clock minus device clock, for countdowns. */
  clockOffset: number;
  setTheme: (themeId: ThemeId) => Promise<boolean>;
  saveSettings: (settings: PlayerSettings) => Promise<boolean>;
  equipFairy: (fairyId: FairyId) => Promise<boolean>;
  unlockFairy: (fairyId: FairyId) => Promise<boolean>;
  claimMission: (missionId: string) => Promise<boolean>;
  claimAll: (scope: MissionScope) => Promise<boolean>;
  /** Stamina +1 / +5. */
  restoreHearts: (itemId: ItemId) => Promise<boolean>;
  /** Starts a server session. Errors (e.g. no hearts) come back as `error`. */
  startGame: (mode: GameMode) => Promise<SessionResult>;
  /** Loads the saved game. */
  resumeGame: () => Promise<SessionResult>;
  /** Pays for one power-up in a session; resolves true if it may be applied. */
  spendGameItem: (sessionId: string, itemId: PowerItem) => Promise<boolean>;
  /** Submits a finished game for server validation. */
  finishGame: (request: FinishGameRequest) => Promise<GameSaveResult>;
};

export type SessionResult = { session: GameSession; error: null } | { session: null; error: string };

export type GameSaveResult = { saved: boolean; message: string | null; outcome: GameOutcome | null };

export const PlayerContext = createContext<PlayerState | null>(null);

export const usePlayer = (): PlayerState => {
  const value = useContext(PlayerContext);
  if (!value) throw new Error('usePlayer must be used inside <PlayerProvider>');
  return value;
};
