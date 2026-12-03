import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

// Game audio is temporarily switched off. These checks make sure the app
// cannot make a sound: the stub never touches Web Audio, and the real engine
// (audio/synth.ts) is not imported anywhere, so it never ships.

const CLIENT = join(import.meta.dirname, '..', 'src', 'client');

const sourceFiles = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return /\.(ts|tsx|html)$/.test(entry.name) ? [path] : [];
  });

test('the sound stub never creates audio', async () => {
  let created = 0;
  class CountingAudioContext {
    constructor() {
      created += 1;
    }
  }
  Object.defineProperty(globalThis, 'window', { configurable: true, value: { AudioContext: CountingAudioContext } });
  const sfx = await import('../src/client/audio/sfx');
  assert.equal(sfx.AUDIO_ENABLED, false);
  sfx.unlockAudio();
  for (const name of ['click', 'select', 'place', 'invalid', 'clear', 'combo', 'stage', 'unlock', 'gameover'] as const) {
    sfx.playSfx(name, 3);
  }
  sfx.stopAllSfx();
  assert.equal(created, 0);
});

test('no client code uses the sound engine or any other audio API', () => {
  const offenders: string[] = [];
  for (const file of sourceFiles(CLIENT)) {
    if (file.endsWith(join('audio', 'synth.ts'))) continue;
    const text = readFileSync(file, 'utf8');
    if (/audio\/synth|from '\.\/synth'/.test(text)) offenders.push(`${file}: imports the engine`);
    if (/\b(AudioContext|webkitAudioContext|speechSynthesis|SpeechSynthesisUtterance|HTMLAudioElement)\b|new Audio\(|<audio|<video/.test(text)) {
      offenders.push(`${file}: uses an audio API`);
    }
  }
  assert.deepEqual(offenders, []);
});
