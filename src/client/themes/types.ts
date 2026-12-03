import type { Sprite } from '../art/types';

/** Item icons are drawn on a 10×10 grid and shown at whole multiples (10/20/30/40px). */
export const ITEM_GRID = 10;

/** One themed piece type. Every cell of a piece shows its tile colour and icon. */
export type PieceItem = {
  id: string;
  name: string;
  /** Solid cell colour; bevel tones are derived from it. */
  tile: string;
  sprite: Sprite;
};

export type BoardStyle = {
  /** Outer frame of the board. */
  frame: string;
  /** Board background: the grid lines between cells, a shade darker than an empty cell. */
  wash: string;
  /** Empty cell fill (light, so open spaces read clearly) and its crisp outline. */
  empty: string;
  emptyEdge: string;
  /** Highlights: combo, score pops, ghost outline. */
  accent: string;
  /** Text on top of the accent colour. */
  accentInk: string;
};

/** Exactly eight piece types per theme (matches PIECE_KINDS in the engine). */
export type ItemSet = readonly [
  PieceItem,
  PieceItem,
  PieceItem,
  PieceItem,
  PieceItem,
  PieceItem,
  PieceItem,
  PieceItem,
];

export type ThemeArt = {
  board: BoardStyle;
  items: ItemSet;
};
