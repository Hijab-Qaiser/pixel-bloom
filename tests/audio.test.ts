import assert from 'node:assert/strict';
import { test } from 'node:test';

// A tiny stand-in for the browser's Web Audio API and page events, so the
// sound engine's rules can be checked without a browser.

type Listener = () => void;

const contexts: FakeAudioContext[] = [];
/** Natural notes last at least ~60ms; a fade-out stops within ~30ms. */
const CUT_WINDOW_S = 0.045;

class FakeParam {
  value = 1;
  setValueAtTime() {}
  exponentialRampToValueAtTime() {}
  linearRampToValueAtTime(value: number) {
    this.value = value;
  }
  cancelScheduledValues() {}
}

class FakeNode {
  connect() {}
  disconnect() {}
}

class FakeGain extends FakeNode {
  gain = new FakeParam();
}

class FakeFilter extends FakeNode {
  type = 'lowpass';
  frequency = new FakeParam();
}

class FakeOscillator extends FakeNode {
  type = 'sine';
  frequency = new FakeParam();
  onended: (() => void) | null = null;
  /** When the note is set to end (its natural end, or a quick fade-out). */
  stopAt = Number.POSITIVE_INFINITY;
  readonly owner: FakeAudioContext;
  constructor(owner: FakeAudioContext) {
    super();
    this.owner = owner;
    owner.oscillators.push(this);
  }
  start() {}
  stop(when = 0) {
    this.stopAt = Math.min(this.stopAt, when);
  }
  /** Cut short: ends within the engine's fade window from now. */
  get cut() {
    return this.stopAt <= this.owner.currentTime + CUT_WINDOW_S;
  }
}

class FakeAudioContext {
  state: 'running' | 'suspended' | 'closed' = 'running';
  currentTime = 0;
  destination = new FakeNode();
  oscillators: FakeOscillator[] = [];
  constructor() {
    contexts.push(this);
  }
  createGain() {
    return new FakeGain();
  }
  createBiquadFilter() {
    return new FakeFilter();
  }
  createOscillator() {
    return new FakeOscillator(this);
  }
  /** How long waking up takes (browsers resume audio asynchronously). */
  resumeDelayMs = 0;
  resume() {
    return new Promise<void>((resolve) => {
      setTimeout(() => {
        if (this.state !== 'closed') this.state = 'running';
        resolve();
      }, this.resumeDelayMs);
    });
  }
  suspend() {
    this.state = 'suspended';
    return Promise.resolve();
  }
  close() {
    this.state = 'closed';
    return Promise.resolve();
  }
  /** Oscillators still sounding. */
  get live() {
    return this.oscillators.filter((osc) => !osc.cut).length;
  }
}

const docListeners = new Map<string, Listener[]>();
const winListeners = new Map<string, Listener[]>();
const on = (map: Map<string, Listener[]>) => (type: string, listener: Listener) => {
  map.set(type, [...(map.get(type) ?? []), listener]);
};
const fire = (map: Map<string, Listener[]>, type: string) => {
  for (const listener of map.get(type) ?? []) listener();
};

const fakeDocument = { visibilityState: 'visible', addEventListener: on(docListeners) };
Object.defineProperty(globalThis, 'window', {
  configurable: true,
  value: { AudioContext: FakeAudioContext, addEventListener: on(winListeners) },
});
Object.defineProperty(globalThis, 'document', { configurable: true, value: fakeDocument });

const { playSfx, stopAllSfx, unlockAudio } = await import('../src/client/audio/synth');
const { getPreferences, setPreferences } = await import('../src/client/app/preferences');

const latest = () => {
  const ctx = contexts.at(-1);
  assert.ok(ctx, 'an audio context exists');
  return ctx;
};
const setSound = (sound: boolean) => setPreferences({ ...getPreferences(), sound });

test('one audio engine is shared, however often sounds play', () => {
  unlockAudio();
  unlockAudio();
  for (let i = 0; i < 20; i += 1) {
    playSfx('place');
    latest().currentTime += 0.5;
  }
  assert.equal(contexts.length, 1, 'no duplicate AudioContext');
});

test('overlapping sounds are capped so they never pile up', () => {
  const ctx = latest();
  stopAllSfx();
  ctx.currentTime += 1;
  const first = ctx.oscillators.length;
  for (const name of ['clear', 'stage', 'unlock', 'gameover', 'combo'] as const) {
    playSfx(name, 4);
    ctx.currentTime += 0.01;
  }
  // clear (3) + stage (4) were faded out; unlock, gameover & combo (3 each) remain.
  assert.equal(ctx.oscillators.length - first, 16);
  assert.equal(ctx.live, 9, 'only the newest three effects keep sounding');
  assert.ok(ctx.oscillators.slice(first, first + 7).every((osc) => osc.cut), 'the oldest two were faded out');
});

test('a repeated event within a moment plays only one chime', () => {
  const ctx = latest();
  stopAllSfx();
  const before = ctx.oscillators.length;
  playSfx('select');
  playSfx('select');
  assert.equal(ctx.oscillators.length - before, 2, 'select has two notes, created once');
});

test('a button click gives way to the sound that follows it', () => {
  const ctx = latest();
  stopAllSfx();
  ctx.currentTime += 1;
  playSfx('click');
  const click = ctx.oscillators.at(-1);
  playSfx('select');
  assert.equal(click?.cut, true);
  assert.equal(ctx.live, 2, 'only the select chime is left');
});

test('stopAllSfx silences everything (used when the game pauses or closes)', () => {
  const ctx = latest();
  ctx.currentTime += 1;
  playSfx('stage');
  assert.ok(ctx.live > 0);
  stopAllSfx();
  assert.equal(ctx.live, 0);
});

test('muting stops sounds at once, and nothing plays while muted', async () => {
  const ctx = latest();
  ctx.currentTime += 1;
  playSfx('gameover');
  setSound(false);
  assert.equal(ctx.live, 0, 'ringing sounds cut on mute');
  assert.equal(ctx.state, 'suspended');
  const before = ctx.oscillators.length;
  unlockAudio();
  playSfx('clear');
  playSfx('combo', 3);
  assert.equal(ctx.oscillators.length, before, 'no notes created while muted');
  setSound(true);
  unlockAudio();
  await new Promise((resolve) => setTimeout(resolve, 5));
  assert.equal(ctx.state, 'running');
});

test('switching tabs stops and suspends audio; nothing plays while hidden', async () => {
  const ctx = latest();
  ctx.currentTime += 1;
  playSfx('clear');
  fakeDocument.visibilityState = 'hidden';
  fire(docListeners, 'visibilitychange');
  assert.equal(ctx.live, 0);
  assert.equal(ctx.state, 'suspended');
  const before = ctx.oscillators.length;
  playSfx('place');
  unlockAudio();
  assert.equal(ctx.oscillators.length, before);
  assert.equal(ctx.state, 'suspended', 'stays asleep while hidden');
  fakeDocument.visibilityState = 'visible';
  fire(docListeners, 'visibilitychange');
  assert.equal(ctx.state, 'suspended', 'stays quiet until the player does something');
  unlockAudio();
  await new Promise((resolve) => setTimeout(resolve, 5));
  assert.equal(ctx.state, 'running');
});

test('a sound asked for while the audio wakes up plays once it is awake', async () => {
  const ctx = latest();
  stopAllSfx();
  ctx.currentTime += 1;
  ctx.state = 'suspended';
  ctx.resumeDelayMs = 20;
  const before = ctx.oscillators.length;
  playSfx('place');
  assert.equal(ctx.oscillators.length, before, 'nothing yet: still waking');
  await new Promise((resolve) => setTimeout(resolve, 60));
  assert.equal(ctx.state, 'running');
  assert.equal(ctx.oscillators.length, before + 1, 'the chime plays right after');
});

test('a sound that would come late is dropped, never played out of turn', async () => {
  const ctx = latest();
  ctx.currentTime += 1;
  ctx.state = 'suspended';
  ctx.resumeDelayMs = 400;
  const before = ctx.oscillators.length;
  playSfx('clear');
  await new Promise((resolve) => setTimeout(resolve, 500));
  assert.equal(ctx.state, 'running');
  assert.equal(ctx.oscillators.length, before, 'no stale sound');
  ctx.resumeDelayMs = 0;
});

test('closing the page shuts the engine down', () => {
  const ctx = latest();
  ctx.currentTime += 1;
  playSfx('stage');
  fire(winListeners, 'pagehide');
  assert.equal(ctx.live, 0);
  assert.equal(ctx.state, 'closed');
  // Lifecycle listeners are installed once, not per sound.
  assert.equal(docListeners.get('visibilitychange')?.length, 1);
  assert.equal(winListeners.get('pagehide')?.length, 1);
});
