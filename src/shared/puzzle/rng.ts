/**
 * Small deterministic random numbers (mulberry32). The state is a plain number
 * so it can live inside game state, which keeps Undo and the shared Daily
 * puzzle reproducible.
 */
export const nextRandom = (state: number): [value: number, next: number] => {
  const next = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(next ^ (next >>> 15), 1 | next);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return [((t ^ (t >>> 14)) >>> 0) / 4294967296, next];
};

/** Random integer in [0, max). */
export const nextInt = (state: number, max: number): [value: number, next: number] => {
  const [value, next] = nextRandom(state);
  return [Math.floor(value * max), next];
};

/** FNV-1a hash, used to turn "daily-2026-12-03" into a seed. */
export const hashSeed = (text: string): number => {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash | 0;
};
