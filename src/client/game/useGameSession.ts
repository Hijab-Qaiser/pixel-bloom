import { useCallback, useEffect, useRef, useState } from 'react';
import type { GameSession } from '../../shared/api';
import type { GameMode } from '../../shared/game';
import type { PlayerProfile, SavedGameSummary } from '../../shared/player';
import type { GameState } from '../../shared/puzzle/game';
import { dailySeed, nextStageNumber } from '../../shared/puzzle/modes';
import {
  replayGame,
  stepGame,
  type LoggedAction,
  type PowerItem,
  type SessionSetup,
  type StepResult,
} from '../../shared/puzzle/session';
import { api, notify } from '../app/api';
import { usePlayer, type GameSaveResult } from '../app/playerContext';

/** How long to wait after a move before autosaving. */
const AUTOSAVE_DELAY_MS = 350;

export type SessionPhase =
  | { kind: 'loading' }
  /** A different game is saved: continue it or start fresh? */
  | { kind: 'choose'; saved: SavedGameSummary }
  /** The game can't start (e.g. no stage hearts). */
  | { kind: 'blocked'; message: string; canRetry: boolean }
  | { kind: 'ready' };

export type PlayState = {
  /** Server session id; null for guest/offline games that aren't saved. */
  sessionId: string | null;
  /** Bumps on every new game so the board view starts fresh. */
  serial: number;
  setup: SessionSetup;
  game: GameState;
  log: LoggedAction[];
  bestAtStart: number;
};

const bestFor = (profile: PlayerProfile, mode: GameMode, dateKey: string) =>
  mode === 'endless'
    ? profile.records.endlessBest
    : mode === 'daily' && profile.records.dailyBest?.dateKey === dateKey
      ? profile.records.dailyBest.score
      : 0;

export const useGameSession = (mode: GameMode, resume: boolean) => {
  const player = usePlayer();
  const { snapshot, loading, offline } = player;
  const [phase, setPhase] = useState<SessionPhase>({ kind: 'loading' });
  const [play, setPlay] = useState<PlayState | null>(null);

  const playRef = useRef<PlayState | null>(null);
  const syncedRef = useRef(0);
  const syncingRef = useRef(false);
  const finishedRef = useRef(false);
  const startedRef = useRef(false);
  const warnedRef = useRef(false);
  const serialRef = useRef(0);
  const snapshotRef = useRef(snapshot);
  const playerRef = useRef(player);

  useEffect(() => {
    snapshotRef.current = snapshot;
    playerRef.current = player;
  });

  const install = useCallback((next: Omit<PlayState, 'serial'>, synced: number) => {
    serialRef.current += 1;
    const state: PlayState = { ...next, serial: serialRef.current };
    playRef.current = state;
    syncedRef.current = synced;
    finishedRef.current = false;
    setPlay(state);
    setPhase({ kind: 'ready' });
  }, []);

  /** A game that only lives on this device (guests, or the server is unreachable). */
  const startLocal = useCallback(() => {
    const { profile, daily } = snapshotRef.current;
    const setup: SessionSetup = {
      mode,
      fairy: profile.equippedFairy,
      seed: mode === 'daily' ? dailySeed(daily.dateKey) : Math.floor(Math.random() * 2 ** 31),
      stage: mode === 'stages' ? nextStageNumber(profile.records.stagesCleared) : null,
      dateKey: daily.dateKey,
    };
    const replay = replayGame(setup, []);
    if (!replay.ok) return;
    install({ sessionId: null, setup, game: replay.state, log: [], bestAtStart: bestFor(profile, mode, daily.dateKey) }, 0);
  }, [mode, install]);

  const installSession = useCallback(
    (session: GameSession) => {
      const replay = replayGame(session.setup, session.actions);
      if (!replay.ok) {
        setPhase({ kind: 'blocked', message: "That saved game couldn't be restored.", canRetry: true });
        return;
      }
      const { profile, daily } = snapshotRef.current;
      install(
        {
          sessionId: session.sessionId,
          setup: session.setup,
          game: replay.state,
          log: session.actions,
          bestAtStart: bestFor(profile, session.setup.mode, daily.dateKey),
        },
        session.actions.length
      );
    },
    [install]
  );

  /** Starts a new game (or loads the saved one). */
  const begin = useCallback(
    async (kind: 'new' | 'resume') => {
      setPhase({ kind: 'loading' });
      const current = playerRef.current;
      if (current.snapshot.isGuest || current.offline) {
        startLocal();
        return;
      }
      const result = kind === 'resume' ? await current.resumeGame() : await current.startGame(mode);
      if (result.session) {
        installSession(result.session);
        // Bring back the theme the game was saved with.
        if (kind === 'resume' && result.session.themeId !== playerRef.current.snapshot.profile.themeId) {
          void playerRef.current.setTheme(result.session.themeId);
        }
      } else {
        setPhase({ kind: 'blocked', message: result.error, canRetry: kind === 'resume' || mode !== 'stages' });
      }
    },
    [mode, startLocal, installSession]
  );

  // Decide how to open once the player has loaded.
  useEffect(() => {
    if (loading || startedRef.current) return;
    startedRef.current = true;
    const saved = snapshot.savedGame;
    // Decide after this render so state updates don't cascade inside the effect.
    void Promise.resolve().then(() => {
      if (resume) return begin('resume');
      if (saved && !snapshot.isGuest && !offline) return setPhase({ kind: 'choose', saved });
      return begin('new');
    });
  }, [loading, resume, snapshot.savedGame, snapshot.isGuest, offline, begin]);

  // ---------- moves ----------

  /** Applies one move if it is legal (the same check the server replays). */
  const act = useCallback((action: LoggedAction): StepResult => {
    const current = playRef.current;
    if (!current) return { ok: false, reason: 'No game' };
    const step = stepGame(current.game, action);
    if (step.ok) {
      const next = { ...current, game: step.state, log: [...current.log, action] };
      playRef.current = next;
      setPlay(next);
    }
    return step;
  }, []);

  // ---------- autosave ----------

  const flush = useCallback(async (keepalive: boolean): Promise<void> => {
    if (syncingRef.current && !keepalive) return;
    // A few rounds: moves made while uploading, or a resync, go out right after.
    for (let round = 0; round < 3; round += 1) {
      const current = playRef.current;
      if (!current?.sessionId || finishedRef.current) return;
      const from = syncedRef.current;
      if (current.log.length <= from) return;
      syncingRef.current = true;
      const response = await api.syncGame(
        { sessionId: current.sessionId, from, actions: current.log.slice(from), themeId: snapshotRef.current.profile.themeId },
        keepalive
      );
      syncingRef.current = false;
      if (response.status === 'ok') {
        syncedRef.current = Math.max(syncedRef.current, response.synced);
        warnedRef.current = false;
      } else if (response.synced !== undefined && response.synced !== from) {
        // The server holds a different count: resend from there.
        syncedRef.current = response.synced;
      } else {
        if (!warnedRef.current && !keepalive) {
          warnedRef.current = true;
          notify(`Autosave paused: ${response.message}`);
        }
        return;
      }
      if (keepalive) return;
    }
  }, []);

  useEffect(() => {
    if (!play?.sessionId || play.log.length <= syncedRef.current) return;
    const timer = window.setTimeout(() => void flush(false), AUTOSAVE_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [play, flush]);

  // Save on the way out: tab hidden, page closing or leaving the screen.
  useEffect(() => {
    const onHidden = () => {
      if (document.visibilityState === 'hidden') void flush(true);
    };
    const onPageHide = () => void flush(true);
    document.addEventListener('visibilitychange', onHidden);
    window.addEventListener('pagehide', onPageHide);
    return () => {
      document.removeEventListener('visibilitychange', onHidden);
      window.removeEventListener('pagehide', onPageHide);
      void flush(true);
    };
  }, [flush]);

  // ---------- power-ups & finishing ----------

  /** Pays for a power-up on the server before it is applied. */
  const spend = useCallback(async (item: PowerItem): Promise<boolean> => {
    const current = playRef.current;
    if (!current?.sessionId) {
      notify('Log in to Reddit to use power-ups');
      return false;
    }
    return playerRef.current.spendGameItem(current.sessionId, item);
  }, []);

  const finish = useCallback(async (): Promise<GameSaveResult> => {
    const current = playRef.current;
    if (!current?.sessionId) return { saved: false, message: null, outcome: null };
    finishedRef.current = true;
    const result = await playerRef.current.finishGame({
      sessionId: current.sessionId,
      from: 0,
      actions: current.log,
      clientScore: current.game.score,
    });
    if (!result.saved) finishedRef.current = false;
    return result;
  }, []);

  return {
    phase,
    play,
    act,
    spend,
    finish,
    restart: () => void begin('new'),
    chooseContinue: () => void begin('resume'),
    chooseNew: () => void begin('new'),
    retry: () => void begin(resume ? 'resume' : 'new'),
  };
};

export type GameSessionControls = ReturnType<typeof useGameSession>;
