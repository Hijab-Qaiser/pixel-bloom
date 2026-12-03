import type { ThemeId } from '../../shared/game';
import { pixelDataUrl } from '../welcome/pixels';
import { AUTUMN_THEME } from './autumn';
import { FRESH_GREEN_THEME } from './freshGreen';
import { SAKURA_THEME } from './sakura';
import { SEA_THEME } from './sea';
import { SNOW_THEME } from './snow';
import { STANDARD_THEME } from './standard';
import type { PieceItem, ThemeArt } from './types';

export const THEME_ART: Record<ThemeId, ThemeArt> = {
  standard: STANDARD_THEME,
  sakura: SAKURA_THEME,
  freshGreen: FRESH_GREEN_THEME,
  sea: SEA_THEME,
  autumn: AUTUMN_THEME,
  snow: SNOW_THEME,
};

const toRgb = (hex: string): [number, number, number] => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
];

/** Mixes a "#rrggbb" colour towards another by `amount` (0–1). */
export const mixHex = (from: string, to: string, amount: number): string => {
  const a = toRgb(from);
  const b = toRgb(to);
  return `#${a
    .map((channel, i) => Math.round(channel + ((b[i] ?? channel) - channel) * amount).toString(16).padStart(2, '0'))
    .join('')}`;
};

/** Pre-rendered look for one piece type: tile tones + crisp icon image. */
export type TileLook = {
  fill: string;
  light: string;
  dark: string;
  icon: string;
  name: string;
};

const lookCache = new Map<PieceItem, TileLook>();

export const tileLook = (item: PieceItem): TileLook => {
  const cached = lookCache.get(item);
  if (cached) return cached;
  const look: TileLook = {
    fill: item.tile,
    light: mixHex(item.tile, '#ffffff', 0.45),
    dark: mixHex(item.tile, '#2a1a2e', 0.28),
    icon: pixelDataUrl(item.sprite.rows, item.sprite.palette),
    name: item.name,
  };
  lookCache.set(item, look);
  return look;
};

/** Tile look for a piece kind in a theme (kinds wrap if a theme ever has fewer items). */
export const kindLook = (themeId: ThemeId, kind: number): TileLook => {
  const { items } = THEME_ART[themeId];
  return tileLook(items[kind % items.length] ?? items[0]);
};
