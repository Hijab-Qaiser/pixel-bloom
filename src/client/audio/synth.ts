import { getPreferences, subscribePreferences } from '../app/preferences';

// TEMPORARILY DISABLED: nothing in the app imports this engine, so none of it
// ships in the build. Game code talks to the silent stub in ./sfx.ts instead.
// To bring sound back, re-export from here in sfx.ts and restore the gesture
// listeners in App.tsx.

// Soft retro sound effects, synthesised with the Web Audio API.
//
// This is the game's only audio source: there are no audio files, no
// background music and no speech. Every sound is a short chime played in
// response to something the player did. The engine is a single module-level
// instance (React re-renders and remounts never create another one), and it:
//   - stays silent while sound is off and stops at once when it is muted;
//   - stops everything and suspends when the tab is hidden, and closes when
//     the page goes away;
//   - caps overlapping sounds, so effects never pile up into a drone.

export type SfxName = 'click' | 'select' | 'place' | 'invalid' | 'clear' | 'combo' | 'stage' | 'unlock' | 'gameover';

type Wave = 'triangle' | 'sine';

type Note = {
  freq: number;
  /** Seconds after the effect starts. */
  at: number;
  dur: number;
  wave?: Wave;
  gain?: number;
};

type Voice = {
  name: SfxName;
  startedAt: number;
  gain: GainNode;
  oscillators: OscillatorNode[];
  remaining: number;
};

type Engine = {
  ctx: AudioContext;
  master: GainNode;
  voices: Set<Voice>;
};

const MASTER_GAIN = 0.14;
/** Rounds off the top end so every tone stays gentle. */
const SOFTEN_HZ = 3200;
/** At most this many effects sound together; the oldest fades out first. */
const MAX_VOICES = 3;
/** The same effect fired again this soon (double events) is skipped. */
const REPEAT_GAP_S = 0.07;
const FADE_S = 0.025;
/** A sound waiting for the audio to wake is dropped after this long. */
const LATE_LIMIT_MS = 250;

let engine: Engine | null = null;
let lifecycleBound = false;

const canUseAudio = () => typeof window !== 'undefined' && typeof window.AudioContext === 'function';

const fadeOut = (voice: Voice, ctx: AudioContext) => {
  const now = ctx.currentTime;
  voice.gain.gain.cancelScheduledValues(now);
  voice.gain.gain.setValueAtTime(voice.gain.gain.value, now);
  voice.gain.gain.linearRampToValueAtTime(0, now + FADE_S);
  for (const osc of voice.oscillators) {
    try {
      osc.stop(now + FADE_S + 0.005);
    } catch {
      // Already stopped.
    }
  }
};

/** Silences every sound that is playing right now. */
export const stopAllSfx = () => {
  if (!engine) return;
  for (const voice of engine.voices) fadeOut(voice, engine.ctx);
  engine.voices.clear();
};

const suspend = () => {
  stopAllSfx();
  if (engine && engine.ctx.state === 'running') void engine.ctx.suspend().catch(() => undefined);
};

const shutdown = () => {
  stopAllSfx();
  if (!engine) return;
  const { ctx } = engine;
  engine = null;
  void ctx.close().catch(() => undefined);
};

const resumeIfAllowed = () => {
  if (!engine || !getPreferences().sound || document.visibilityState === 'hidden') return;
  if (engine.ctx.state === 'suspended') void engine.ctx.resume().catch(() => undefined);
};

/** Page lifecycle & mute wiring, installed once per page. */
const bindLifecycle = () => {
  if (lifecycleBound) return;
  lifecycleBound = true;
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') suspend();
  });
  // Mobile browsers may freeze a background tab without another event.
  document.addEventListener('freeze', suspend);
  window.addEventListener('pagehide', shutdown);
  subscribePreferences(() => {
    if (!getPreferences().sound) suspend();
  });
};

const getEngine = (): Engine | null => {
  if (!canUseAudio()) return null;
  bindLifecycle();
  if (!engine) {
    try {
      const ctx = new window.AudioContext();
      const soften = ctx.createBiquadFilter();
      soften.type = 'lowpass';
      soften.frequency.value = SOFTEN_HZ;
      const master = ctx.createGain();
      master.gain.value = MASTER_GAIN;
      master.connect(soften);
      soften.connect(ctx.destination);
      engine = { ctx, master, voices: new Set() };
    } catch {
      return null;
    }
  }
  return engine;
};

/** Call from a user gesture so later effects can play (browsers require one). */
export const unlockAudio = () => {
  if (!getPreferences().sound || document.visibilityState === 'hidden') return;
  if (getEngine()) resumeIfAllowed();
};

const startVoice = (name: SfxName, notes: readonly Note[], afterResume = false) => {
  if (!getPreferences().sound || document.visibilityState === 'hidden') return;
  const current = getEngine();
  if (!current) return;
  const { ctx, master, voices } = current;
  if (ctx.state === 'suspended' && !afterResume) {
    // Waking the audio is asynchronous: play once it's awake, unless that
    // takes so long the sound would no longer match what the player did.
    const requested = performance.now();
    void ctx
      .resume()
      .then(() => {
        if (performance.now() - requested <= LATE_LIMIT_MS) startVoice(name, notes, true);
      })
      .catch(() => undefined);
    return;
  }
  if (ctx.state !== 'running') return;

  const now = ctx.currentTime;
  for (const voice of voices) {
    // A double-fired event: one chime is enough.
    if (voice.name === name && now - voice.startedAt < REPEAT_GAP_S) return;
  }
  // A button click is replaced by the more specific sound that follows it.
  if (name !== 'click') {
    for (const voice of voices) {
      if (voice.name === 'click') {
        fadeOut(voice, ctx);
        voices.delete(voice);
      }
    }
  }
  while (voices.size >= MAX_VOICES) {
    const oldest = voices.values().next().value;
    if (!oldest) break;
    fadeOut(oldest, ctx);
    voices.delete(oldest);
  }

  const gain = ctx.createGain();
  gain.connect(master);
  const voice: Voice = { name, startedAt: now, gain, oscillators: [], remaining: notes.length };
  const start = now + 0.005;
  for (const note of notes) {
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    const t0 = start + note.at;
    const t1 = t0 + note.dur;
    osc.type = note.wave ?? 'triangle';
    osc.frequency.setValueAtTime(note.freq, t0);
    // Smooth attack and release: no clicks, no harsh edges.
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.exponentialRampToValueAtTime(note.gain ?? 0.4, t0 + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, t1);
    osc.connect(env);
    env.connect(gain);
    osc.onended = () => {
      osc.disconnect();
      env.disconnect();
      voice.remaining -= 1;
      if (voice.remaining <= 0) {
        voices.delete(voice);
        gain.disconnect();
      }
    };
    osc.start(t0);
    osc.stop(t1 + 0.02);
    voice.oscillators.push(osc);
  }
  voices.add(voice);
};

// Note frequencies (Hz).
const N = {
  G4: 392,
  A4: 440,
  C5: 523.3,
  D5: 587.3,
  E5: 659.3,
  G5: 784,
  A5: 880,
  C6: 1046.5,
  E6: 1318.5,
  G6: 1568,
};

const semitone = (freq: number, steps: number) => freq * 2 ** (steps / 12);

const EFFECTS: Record<Exclude<SfxName, 'combo'>, readonly Note[]> = {
  click: [{ freq: N.A5, at: 0, dur: 0.035, wave: 'sine', gain: 0.18 }],
  select: [
    { freq: N.E5, at: 0, dur: 0.05, gain: 0.3 },
    { freq: N.A5, at: 0.035, dur: 0.06, wave: 'sine', gain: 0.22 },
  ],
  place: [{ freq: N.G4, at: 0, dur: 0.07, gain: 0.45 }],
  invalid: [
    { freq: N.D5, at: 0, dur: 0.08, gain: 0.25 },
    { freq: N.A4, at: 0.08, dur: 0.11, gain: 0.25 },
  ],
  clear: [
    { freq: N.C6, at: 0, dur: 0.07, wave: 'sine', gain: 0.35 },
    { freq: N.E6, at: 0.06, dur: 0.07, wave: 'sine', gain: 0.35 },
    { freq: N.G6, at: 0.12, dur: 0.14, wave: 'sine', gain: 0.3 },
  ],
  stage: [
    { freq: N.G5, at: 0, dur: 0.1, gain: 0.3 },
    { freq: N.C6, at: 0.1, dur: 0.1, gain: 0.3 },
    { freq: N.E6, at: 0.2, dur: 0.1, gain: 0.3 },
    { freq: N.G6, at: 0.3, dur: 0.36, wave: 'sine', gain: 0.28 },
  ],
  unlock: [
    { freq: N.G5, at: 0, dur: 0.09, wave: 'sine', gain: 0.3 },
    { freq: N.C6, at: 0.08, dur: 0.09, wave: 'sine', gain: 0.3 },
    { freq: N.E6, at: 0.16, dur: 0.24, wave: 'sine', gain: 0.28 },
  ],
  gameover: [
    { freq: N.E5, at: 0, dur: 0.13 },
    { freq: N.D5, at: 0.13, dur: 0.13 },
    { freq: N.C5, at: 0.26, dur: 0.3, gain: 0.35 },
  ],
};

/** Combo sparkle: climbs two semitones per combo level. */
const comboNotes = (level: number): Note[] => {
  const lift = Math.min(Math.max(level, 2), 6) * 2;
  return [N.C6, N.E6, N.G6].map((freq, i) => ({
    freq: semitone(freq, lift),
    at: i * 0.055,
    dur: i === 2 ? 0.16 : 0.06,
    wave: 'sine',
    gain: 0.3,
  }));
};

/** Plays an effect. `level` is the combo size for "combo". */
export const playSfx = (name: SfxName, level = 2) => {
  startVoice(name, name === 'combo' ? comboNotes(level) : EFFECTS[name]);
};
