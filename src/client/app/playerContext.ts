import { createContext, useContext } from 'react';
import type { FairyId, MissionScope, ThemeId } from '../../shared/game';
import type { PlayerSnapshot } from '../../shared/player';

export type PlayerState = {
  snapshot: PlayerSnapshot;
  /** First load still in flight. */
  loading: boolean;
  /** The server could not be reached; showing a local guest garden. */
  offline: boolean;
  /** A save is in progress (buttons should avoid double submits). */
  busy: boolean;
  setTheme: (themeId: ThemeId) => Promise<boolean>;
  equipFairy: (fairyId: FairyId) => Promise<boolean>;
  unlockFairy: (fairyId: FairyId) => Promise<boolean>;
  claimMission: (missionId: string) => Promise<boolean>;
  claimAll: (scope: MissionScope) => Promise<boolean>;
};

export const PlayerContext = createContext<PlayerState | null>(null);

export const usePlayer = (): PlayerState => {
  const value = useContext(PlayerContext);
  if (!value) throw new Error('usePlayer must be used inside <PlayerProvider>');
  return value;
};
