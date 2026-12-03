import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { ApiResponse, FinishGameRequest } from '../../shared/api';
import type { FairyId, GameMode, ItemId, MissionScope, ThemeId } from '../../shared/game';
import { buildGuestSnapshot, type PlayerSettings, type PlayerSnapshot } from '../../shared/player';
import type { PowerItem } from '../../shared/puzzle/session';
import { api, notify } from './api';
import { PlayerContext, type GameSaveResult, type PlayerState, type SessionResult } from './playerContext';
import { getPreferences, setPreferences } from './preferences';

const GUEST_NOTE = 'Log in to Reddit to save your garden';

// Sound & animation choices made on this device always win: a server reply
// that was sent before a mute (theme, power-up, finish…) must not unmute.
const withLocalSettings = (next: PlayerSnapshot): PlayerSnapshot => ({
  ...next,
  profile: { ...next.profile, settings: getPreferences() },
});

export const PlayerProvider = ({ children }: { children: ReactNode }) => {
  const [snapshot, setSnapshot] = useState<PlayerSnapshot>(() => {
    const guest = buildGuestSnapshot(new Date());
    return { ...guest, profile: { ...guest.profile, settings: getPreferences() } };
  });
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);
  const [busy, setBusy] = useState(false);
  const [clockOffset, setClockOffset] = useState(0);
  const busyRef = useRef(false);
  const snapshotRef = useRef(snapshot);

  useEffect(() => {
    snapshotRef.current = snapshot;
  }, [snapshot]);

  /** True once the player changed sound/animation settings on this visit. */
  const settingsTouchedRef = useRef(false);
  /** Settings saves go out one at a time, so the last choice is the one stored. */
  const settingsQueueRef = useRef<Promise<unknown>>(Promise.resolve());

  const apply = useCallback((next: PlayerSnapshot) => {
    setSnapshot(withLocalSettings(next));
  }, []);

  useEffect(() => {
    let active = true;
    void api.loadPlayer().then((result) => {
      if (!active) return;
      if (result.status === 'ok') {
        // On first load the saved profile brings settings from other devices.
        if (!result.snapshot.isGuest && !settingsTouchedRef.current) setPreferences(result.snapshot.profile.settings);
        apply(result.snapshot);
        setClockOffset(new Date(result.snapshot.serverTime).getTime() - Date.now());
      } else {
        setOffline(true);
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [apply]);

  /** Runs one save at a time and applies the returned snapshot. */
  const run = useCallback(
    async (request: () => Promise<ApiResponse>): Promise<ApiResponse | null> => {
      if (busyRef.current) return null;
      if (snapshotRef.current.isGuest) {
        notify(GUEST_NOTE);
        return null;
      }
      busyRef.current = true;
      setBusy(true);
      const result = await request();
      busyRef.current = false;
      setBusy(false);
      if (result.status === 'error') return result;
      apply(result.snapshot);
      if (result.message) notify(result.message);
      return result;
    },
    [apply]
  );

  /** Like `run`, but toasts errors and resolves a simple success flag. */
  const save = useCallback(
    async (request: () => Promise<ApiResponse>): Promise<boolean> => {
      const result = await run(request);
      if (result?.status === 'error') notify(result.message);
      return result?.status === 'ok';
    },
    [run]
  );

  const setTheme = useCallback(
    async (themeId: ThemeId) => {
      const previous = snapshotRef.current;
      // Themes switch instantly; guests keep the choice for this visit only.
      setSnapshot({ ...previous, profile: { ...previous.profile, themeId } });
      if (previous.isGuest) return true;
      const saved = await save(() => api.setTheme(themeId));
      if (!saved) setSnapshot(previous);
      return saved;
    },
    [save]
  );

  const saveSettings = useCallback(async (settings: PlayerSettings) => {
    const previous = snapshotRef.current;
    settingsTouchedRef.current = true;
    setPreferences(settings);
    setSnapshot({ ...previous, profile: { ...previous.profile, settings } });
    if (previous.isGuest) return true;
    const request = settingsQueueRef.current.then(() => api.saveSettings(settings));
    settingsQueueRef.current = request.catch(() => undefined);
    const result = await request;
    if (result.status === 'error') {
      notify(result.message);
      return false;
    }
    apply(result.snapshot);
    return true;
  }, [apply]);

  const sessionCall = useCallback(
    async (request: () => Promise<ApiResponse>): Promise<SessionResult> => {
      if (snapshotRef.current.isGuest) return { session: null, error: GUEST_NOTE };
      const result = await request();
      if (result.status === 'error') return { session: null, error: result.message };
      apply(result.snapshot);
      return result.session ? { session: result.session, error: null } : { session: null, error: 'No game found' };
    },
    [apply]
  );

  const spendGameItem = useCallback(
    async (sessionId: string, itemId: PowerItem) => {
      const result = await run(() => api.gameItem(sessionId, itemId));
      if (result?.status === 'error') notify(result.message);
      return result?.status === 'ok';
    },
    [run]
  );

  const finishGame = useCallback(
    async (request: FinishGameRequest): Promise<GameSaveResult> => {
      if (snapshotRef.current.isGuest) return { saved: false, message: null, outcome: null };
      const response = await api.finishGame(request);
      if (response.status === 'error') return { saved: false, message: response.message, outcome: null };
      apply(response.snapshot);
      return { saved: true, message: response.message ?? null, outcome: response.outcome ?? null };
    },
    [apply]
  );

  const value = useMemo<PlayerState>(
    () => ({
      snapshot,
      loading,
      offline,
      busy,
      clockOffset,
      setTheme,
      saveSettings,
      equipFairy: (fairyId: FairyId) => save(() => api.equipFairy(fairyId)),
      unlockFairy: (fairyId: FairyId) => save(() => api.unlockFairy(fairyId)),
      claimMission: (missionId: string) => save(() => api.claimMission(missionId)),
      claimAll: (scope: MissionScope) => save(() => api.claimAll(scope)),
      restoreHearts: (itemId: ItemId) => save(() => api.useStamina(itemId)),
      startGame: (mode: GameMode) => sessionCall(() => api.startGame(mode)),
      resumeGame: () => sessionCall(() => api.resumeGame()),
      spendGameItem,
      finishGame,
    }),
    [snapshot, loading, offline, busy, clockOffset, setTheme, saveSettings, save, sessionCall, spendGameItem, finishGame]
  );

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
};
