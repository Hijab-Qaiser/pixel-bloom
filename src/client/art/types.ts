import type { Palette } from '../welcome/palette';

/** A single pixel-art image: one character per pixel, "." is transparent. */
export type Sprite = {
  rows: readonly string[];
  palette: Palette;
};

export type FairyFrame = 'idle' | 'sway' | 'blink' | 'happy';

/**
 * A fairy companion. Sprites may be up to FAIRY_GRID in size; they are
 * centred and bottom-aligned on that canvas so they line up in cards.
 * Frames replace rows of `base`, keyed by row index.
 *  - idle:  neutral pose (usually an empty patch)
 *  - sway:  gentle secondary motion (hair, prop, tail) alternated with idle
 *  - blink: eyes closed, shown briefly every few seconds
 *  - happy: delighted expression for selection / equip moments
 */
export type FairyArt = {
  palette: Palette;
  base: readonly string[];
  frames: Record<FairyFrame, Readonly<Record<number, string>>>;
};

/**
 * Shared fairy canvas. 52 rows fit Haya (the 29×52 welcome avatar); display
 * sizes are whole multiples of this grid (36/72/108/144px wide) so pixels stay crisp.
 */
export const FAIRY_GRID = { width: 36, height: 52 } as const;
