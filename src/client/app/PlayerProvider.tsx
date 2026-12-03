import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { ApiResponse } from '../../shared/api';
import type { FairyId, MissionScope, ThemeId } from '../../shared/game';
import { buildGuestSnapshot, type PlayerSnapshot } from '../../shared/player';
import { api, notify } from './api';
import { PlayerContext, type PlayerState } from './playerContext';

const GUEST_NOTE = 'Log in to Reddit to save your garden';

export const PlayerProvider = ({ children }: { children: ReactNode }) => {
  const [snapshot, setSnapshot] = useState<PlayerSnapshot>(() => buildGuestSnapshot(new Date()));
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const snapshotRef = useRef(snapshot);

  useEffect(() => {
    snapshotRef.current = snapshot;
  }, [snapshot]);

  useEffect(() => {
    let active = true;
    void api.loadPlayer().then((result) => {
      if (!active) return;
      if (result.status === 'ok') setSnapshot(result.snapshot);
      else setOffline(true);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  /** Runs one save at a time and applies the returned snapshot. */
  const run = useCallback(async (request: () => Promise<ApiResponse>): Promise<boolean> => {
    if (busyRef.current) return false;
    if (snapshotRef.current.isGuest) {
      notify(GUEST_NOTE);
      return false;
    }
    busyRef.current = true;
    setBusy(true);
    const result = await request();
    busyRef.current = false;
    setBusy(false);
    if (result.status === 'error') {
      notify(result.message);
      return false;
    }
    setSnapshot(result.snapshot);
    if (result.message) notify(result.message);
    return true;
  }, []);

  const setTheme = useCallback(
    async (themeId: ThemeId) => {
      const previous = snapshotRef.current;
      // Themes switch instantly; guests keep the choice for this visit only.
      setSnapshot({ ...previous, profile: { ...previous.profile, themeId } });
      if (previous.isGuest) {
        notify(GUEST_NOTE);
        return true;
      }
      const saved = await run(() => api.setTheme(themeId));
      if (!saved) setSnapshot(previous);
      return saved;
    },
    [run]
  );

  const value = useMemo<PlayerState>(
    () => ({
      snapshot,
      loading,
      offline,
      busy,
      setTheme,
      equipFairy: (fairyId: FairyId) => run(() => api.equipFairy(fairyId)),
      unlockFairy: (fairyId: FairyId) => run(() => api.unlockFairy(fairyId)),
      claimMission: (missionId: string) => run(() => api.claimMission(missionId)),
      claimAll: (scope: MissionScope) => run(() => api.claimAll(scope)),
    }),
    [snapshot, loading, offline, busy, setTheme, run]
  );

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
};
