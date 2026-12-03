import type { FairyArt } from '../../art/types';
import { GIRL_PALETTE } from '../../welcome/palette';
import { GIRL_BASE, GIRL_FRAME_PATCHES } from '../../welcome/pixelMaps';

/**
 * Haya, the Bloom Fairy: the welcome-screen girl as the starter companion.
 * She reuses the welcome pixel map and palette directly (29×52), so any tweak
 * to the avatar shows up in both places.
 */

/** The 12 face columns that hold both eyes and the mouth. */
const FACE_COL = 8;

const baseRow = (index: number): string => GIRL_BASE[index] ?? '';

const withFace = (row: string, face: string): string =>
  row.slice(0, FACE_COL) + face + row.slice(FACE_COL + face.length);

/** Nudges the antenna heart one pixel to the right. */
const nudgeRight = (row: string): string => `.${row.slice(0, -1)}`;

const SKIN = 'SSSSSSSSSSSS';

/** Closed, gently curved eyes ("‿ ‿"). */
const BLINK_FACE: Readonly<Record<number, string>> = {
  19: SKIN,
  20: SKIN,
  21: 'ESSESSSSESSE',
  22: 'SEESSSSSSEES',
};

/** Smiling "^ ^" eyes and a wide open smile. */
const HAPPY_FACE: Readonly<Record<number, string>> = {
  19: SKIN,
  20: SKIN,
  21: 'SEESSSSSSEES',
  22: 'ESSESSSSESSE',
  24: 'SSSSMSSMSSSS',
  25: 'SSSSSMMSSSSS',
};

const facePatch = (
  face: Readonly<Record<number, string>>,
  rowsWithPose: Readonly<Record<number, string>>
): Record<number, string> => {
  const patch: Record<number, string> = { ...rowsWithPose };
  for (const [key, segment] of Object.entries(face)) {
    const index = Number(key);
    patch[index] = withFace(rowsWithPose[index] ?? baseRow(index), segment);
  }
  return patch;
};

export const HAYA_ART: FairyArt = {
  palette: GIRL_PALETTE,
  base: GIRL_BASE,
  frames: {
    idle: {},
    // The heart on her antenna sways back and forth.
    sway: {
      0: nudgeRight(baseRow(0)),
      1: nudgeRight(baseRow(1)),
      2: nudgeRight(baseRow(2)),
    },
    blink: facePatch(BLINK_FACE, {}),
    // Delighted: waves hello (same pose as the welcome screen) with a big smile.
    happy: facePatch(HAPPY_FACE, GIRL_FRAME_PATCHES.waveA),
  },
};
