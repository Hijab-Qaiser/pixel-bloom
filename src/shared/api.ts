import type { FairyId, MissionScope, ThemeId } from './game';
import type { PlayerSnapshot } from './player';

// ---------- requests ----------

export type SetThemeRequest = { themeId: ThemeId };
export type FairyRequest = { fairyId: FairyId };
export type ClaimMissionRequest = { missionId: string };
export type ClaimAllRequest = { scope: MissionScope };

// ---------- responses ----------

export type ApiSuccess = {
  status: 'ok';
  snapshot: PlayerSnapshot;
  /** Short friendly line for a toast, e.g. "Kiro joined your garden!" */
  message?: string;
};

export type ApiError = {
  status: 'error';
  message: string;
};

export type ApiResponse = ApiSuccess | ApiError;

export const API_ROUTES = {
  player: '/api/player',
  setTheme: '/api/player/theme',
  equipFairy: '/api/fairies/equip',
  unlockFairy: '/api/fairies/unlock',
  claimMission: '/api/missions/claim',
  claimAll: '/api/missions/claim-all',
} as const;
