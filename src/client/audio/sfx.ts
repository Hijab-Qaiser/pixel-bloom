// Game audio is TEMPORARILY DISABLED while unwanted sound in the Reddit
// playtest is investigated.
//
// These are silent stand-ins for the sound engine (kept, unused, in
// ./synth.ts): they never create a Web Audio context, oscillators, media
// elements or speech, so the build contains no audio code at all. Callers
// keep working unchanged.

export type SfxName = 'click' | 'select' | 'place' | 'invalid' | 'clear' | 'combo' | 'stage' | 'unlock' | 'gameover';

/** False while game audio is switched off. */
export const AUDIO_ENABLED = false;

/** Silent while audio is disabled. */
export const playSfx = (name: SfxName, level?: number): void => {
  void name;
  void level;
};

/** Silent while audio is disabled. */
export const stopAllSfx = (): void => {};

/** Silent while audio is disabled. */
export const unlockAudio = (): void => {};
