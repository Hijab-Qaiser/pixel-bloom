import { useSyncExternalStore } from 'react';
import { defaultSettings, isMotionSetting, type PlayerSettings } from '../../shared/player';

// Sound & animation preferences. They live in the player's Redis profile; this
// small store mirrors them locally so they apply instantly (and persist for
// guests on this device).

const STORAGE_KEY = 'pixel-bloom:settings';

const readLocal = (): PlayerSettings => {
  const settings = defaultSettings();
  try {
    const raw: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? 'null');
    if (typeof raw === 'object' && raw !== null) {
      if ('sound' in raw && typeof raw.sound === 'boolean') settings.sound = raw.sound;
      if ('motion' in raw && isMotionSetting(raw.motion)) settings.motion = raw.motion;
    }
  } catch {
    // Storage can be blocked inside embedded frames; defaults are fine.
  }
  return settings;
};

let current: PlayerSettings = typeof window === 'undefined' ? defaultSettings() : readLocal();
const listeners = new Set<() => void>();

export const getPreferences = (): PlayerSettings => current;

export const setPreferences = (next: PlayerSettings) => {
  if (next.sound === current.sound && next.motion === current.motion) return;
  current = { ...next };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
  } catch {
    // Not fatal: the server copy still persists for logged-in players.
  }
  for (const listener of listeners) listener();
};

export const subscribePreferences = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const usePreferences = (): PlayerSettings =>
  useSyncExternalStore(subscribePreferences, getPreferences, getPreferences);
