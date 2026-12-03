import { showToast } from '@devvit/web/client';
import {
  API_ROUTES,
  type ApiResponse,
  type FinishGameRequest,
  type SettingsRequest,
  type SyncGameRequest,
  type SyncResponse,
} from '../../shared/api';
import type { GameMode, ItemId } from '../../shared/game';
import type { PowerItem } from '../../shared/puzzle/session';

/** Shows a Reddit toast; falls back to the console outside the Reddit client. */
export const notify = (text: string) => {
  try {
    showToast(text);
  } catch {
    console.info(`[toast] ${text}`);
  }
};

const OFFLINE = "Couldn't reach the garden. Check your connection.";

const post = (path: string, body: object, keepalive = false): Promise<Response> =>
  fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    keepalive,
  });

const call = async (path: string, body?: object): Promise<ApiResponse> => {
  try {
    const response = body === undefined ? await fetch(path) : await post(path, body);
    const data: ApiResponse = await response.json();
    return data;
  } catch (error) {
    console.error(`Pixel Bloom request to ${path} failed`, error);
    return { status: 'error', message: OFFLINE };
  }
};

/** Autosave upload. `keepalive` lets it finish while the page is closing. */
const sync = async (request: SyncGameRequest, keepalive: boolean): Promise<SyncResponse> => {
  try {
    const response = await post(API_ROUTES.syncGame, request, keepalive);
    const data: SyncResponse = await response.json();
    return data;
  } catch {
    return { status: 'error', message: OFFLINE };
  }
};

export const api = {
  loadPlayer: () => call(API_ROUTES.player),
  setTheme: (themeId: string) => call(API_ROUTES.setTheme, { themeId }),
  saveSettings: (settings: SettingsRequest) => call(API_ROUTES.settings, settings),
  equipFairy: (fairyId: string) => call(API_ROUTES.equipFairy, { fairyId }),
  unlockFairy: (fairyId: string) => call(API_ROUTES.unlockFairy, { fairyId }),
  claimMission: (missionId: string) => call(API_ROUTES.claimMission, { missionId }),
  claimAll: (scope: string) => call(API_ROUTES.claimAll, { scope }),
  useStamina: (itemId: ItemId) => call(API_ROUTES.useStamina, { itemId }),
  startGame: (mode: GameMode) => call(API_ROUTES.startGame, { mode }),
  resumeGame: () => call(API_ROUTES.resumeGame, {}),
  gameItem: (sessionId: string, itemId: PowerItem) => call(API_ROUTES.gameItem, { sessionId, itemId }),
  finishGame: (request: FinishGameRequest) => call(API_ROUTES.finishGame, request),
  syncGame: sync,
};
