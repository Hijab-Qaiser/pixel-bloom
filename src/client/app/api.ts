import { showToast } from '@devvit/web/client';
import { API_ROUTES, type ApiResponse } from '../../shared/api';

/** Shows a Reddit toast; falls back to the console outside the Reddit client. */
export const notify = (text: string) => {
  try {
    showToast(text);
  } catch {
    console.info(`[toast] ${text}`);
  }
};

const call = async (path: string, body?: object): Promise<ApiResponse> => {
  try {
    const response = await fetch(
      path,
      body === undefined
        ? undefined
        : {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
          }
    );
    const data: ApiResponse = await response.json();
    return data;
  } catch (error) {
    console.error(`Pixel Bloom request to ${path} failed`, error);
    return { status: 'error', message: "Couldn't reach the garden. Check your connection." };
  }
};

export const api = {
  loadPlayer: () => call(API_ROUTES.player),
  setTheme: (themeId: string) => call(API_ROUTES.setTheme, { themeId }),
  equipFairy: (fairyId: string) => call(API_ROUTES.equipFairy, { fairyId }),
  unlockFairy: (fairyId: string) => call(API_ROUTES.unlockFairy, { fairyId }),
  claimMission: (missionId: string) => call(API_ROUTES.claimMission, { missionId }),
  claimAll: (scope: string) => call(API_ROUTES.claimAll, { scope }),
};
