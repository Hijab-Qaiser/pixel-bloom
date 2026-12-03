import type { FairyId } from '../../shared/game';
import { FAIRY_GRID, type FairyArt, type FairyFrame } from '../art/types';
import type { Palette } from '../welcome/palette';
import { DARYA_ART } from './art/darya';
import { GLAM_ART } from './art/glam';
import { HAYA_ART } from './art/haya';
import { KIRO_ART } from './art/kiro';

export const FAIRY_ART: Record<FairyId, FairyArt> = {
  haya: HAYA_ART,
  kiro: KIRO_ART,
  glam: GLAM_ART,
  darya: DARYA_ART,
};

/**
 * Places a sprite on the shared fairy canvas: centred horizontally and
 * standing on the bottom edge, so every fairy lines up and renders at the
 * same pixel scale in cards.
 */
const fitToGrid = (rows: readonly string[]): readonly string[] => {
  const { width, height } = FAIRY_GRID;
  const blank = '.'.repeat(width);
  const fitted = rows.map((row) => {
    const left = Math.max(0, Math.floor((width - row.length) / 2));
    return `${'.'.repeat(left)}${row}`.padEnd(width, '.').slice(0, width);
  });
  const missing = Math.max(0, height - fitted.length);
  return [...Array.from({ length: missing }, () => blank), ...fitted].slice(-height);
};

const buildFrames = (art: FairyArt): Record<FairyFrame, readonly string[]> => {
  const build = (frame: FairyFrame) =>
    fitToGrid(art.base.map((row, i) => art.frames[frame][i] ?? row));
  return {
    idle: build('idle'),
    sway: build('sway'),
    blink: build('blink'),
    happy: build('happy'),
  };
};

/** Pre-built rows for every fairy and frame, computed once. */
export const FAIRY_FRAMES: Record<FairyId, Record<FairyFrame, readonly string[]>> = {
  haya: buildFrames(HAYA_ART),
  kiro: buildFrames(KIRO_ART),
  glam: buildFrames(GLAM_ART),
  darya: buildFrames(DARYA_ART),
};

/** Relative luminance (0–1) of a "#rrggbb" colour. */
const luminance = (hex: string): number => {
  const channel = (offset: number) => parseInt(hex.slice(offset, offset + 2), 16) / 255;
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
};

const SILHOUETTE_TONES = {
  outline: '#7f6aa6',
  mid: '#a996cc',
  light: '#cbbfe3',
} as const;

/**
 * Three-tone lavender silhouette for fairies not befriended yet: outlines and
 * dark details stay dark, so the shape reads clearly without revealing colours.
 */
const silhouette = (palette: Palette): Palette =>
  Object.fromEntries(
    Object.entries(palette).map(([key, colour]) => {
      const light = luminance(colour);
      const tone =
        light < 0.35 ? SILHOUETTE_TONES.outline : light < 0.72 ? SILHOUETTE_TONES.mid : SILHOUETTE_TONES.light;
      return [key, tone];
    })
  );

export const FAIRY_SILHOUETTES: Record<FairyId, Palette> = {
  haya: silhouette(HAYA_ART.palette),
  kiro: silhouette(KIRO_ART.palette),
  glam: silhouette(GLAM_ART.palette),
  darya: silhouette(DARYA_ART.palette),
};
