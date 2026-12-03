import { usePlayer } from '../app/playerContext';
import { getPreferences, usePreferences } from '../app/preferences';
import { playSfx, stopAllSfx } from './sfx';

/** Sound on/off, shared by every mute control so they always agree. */
export const useSoundToggle = () => {
  const { saveSettings } = usePlayer();
  const { sound } = usePreferences();

  const toggle = () => {
    const next = !getPreferences().sound;
    if (!next) stopAllSfx();
    // Applies instantly; the profile copy saves in the background.
    const saving = saveSettings({ ...getPreferences(), sound: next });
    if (next) playSfx('select');
    return saving;
  };

  return { sound, toggle };
};
