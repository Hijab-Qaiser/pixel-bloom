import { BOW_ROWS, BUTTERFLY_ROWS, HEART_ROWS } from './outlines';
import type { ThemeArt } from './types';

const GREEN = {
  o: '#2f5a3a', // outline
  G: '#5f9a6a', // green
  g: '#8cc79a', // light green
  l: '#d3efd3', // pale
  w: '#ffffff',
  c: '#fbf8e6', // cream
  y: '#f4cf4e', // flower centre
  k: '#26352b', // dark
  p: '#f4aebc', // cheeks
  t: '#e0895f', // terracotta
  T: '#b8623f', // terracotta shade
} as const;

/** Fresh Green: calm clovers, tulips, clouds and ribbons. */
export const FRESH_GREEN_THEME: ThemeArt = {
  board: {
    frame: '#6fa77b',
    wash: '#d4e7cb',
    empty: '#f8fcf4',
    emptyEdge: '#b2d1a5',
    accent: '#4f8a5c',
    accentInk: '#ffffff',
  },
  items: [
    {
      id: 'clover',
      name: 'Lucky Clover',
      tile: '#f6f2d8',
      sprite: {
        palette: GREEN,
        rows: [
          '.oo....oo.',
          'oGGo..oGGo',
          'oGgGooGgGo',
          '.oGGooGGo.',
          '...oyyo...',
          '.oGGooGGo.',
          'oGgGooGgGo',
          'oGGo..oGGo',
          '.oo.o..oo.',
          '.....oo...',
        ],
      },
    },
    {
      id: 'ribbon',
      name: 'Ribbon',
      tile: '#9ccc94',
      sprite: { rows: BOW_ROWS, palette: { o: '#2f5a3a', f: '#f1f9ea', k: '#8cc79a', w: '#ffffff' } },
    },
    {
      id: 'butterfly',
      name: 'Leaf Butterfly',
      tile: '#d4efd9',
      sprite: { rows: BUTTERFLY_ROWS, palette: { o: '#26352b', f: '#5f9a6a', w: '#ffffff', k: '#26352b', s: '#8cc79a' } },
    },
    {
      id: 'tulip',
      name: 'Tulip',
      tile: '#4f8a5c',
      sprite: {
        palette: { ...GREEN, o: '#1f3d28', g: '#bfe6b0' },
        rows: [
          '..........',
          '...o..o...',
          '..owoowo..',
          '..owwwwo..',
          '..owwwco..',
          '...occo...',
          '....g.....',
          '..g.g.g...',
          '...ggg....',
          '....g.....',
        ],
      },
    },
    {
      id: 'cloud',
      name: 'Cloud',
      tile: '#a8d8cf',
      sprite: {
        palette: GREEN,
        rows: [
          '..........',
          '..........',
          '...ooo....',
          '..owwwooo.',
          '.owwwwwwwo',
          'owwkwwkwwo',
          'owpwkkwpwo',
          '.oooooooo.',
          '..........',
          '..........',
        ],
      },
    },
    {
      id: 'heart',
      name: 'Green Heart',
      tile: '#dfeaa0',
      sprite: { rows: HEART_ROWS, palette: { o: '#2f5a3a', f: '#5f9a6a', k: '#bfe6b0', w: '#ffffff', s: '#3f7a4c' } },
    },
    {
      id: 'pottedPlant',
      name: 'Potted Plant',
      tile: '#e2d4f2',
      sprite: {
        palette: GREEN,
        rows: [
          'oo......oo',
          'ogGo..oGgo',
          '.oGGooGGo.',
          '..oGGGGo..',
          '...oGGo...',
          'oooooooooo',
          'otttttttTo',
          '.oTTTTTTo.',
          '.otttttTo.',
          '..oooooo..',
        ],
      },
    },
    {
      id: 'moon',
      name: 'Crescent Moon',
      tile: '#8e9fd6',
      sprite: {
        palette: GREEN,
        rows: [
          '...oo.....',
          '..ocyo....',
          '.ocyo..w..',
          'ocyyo.www.',
          'oyyyo..w..',
          'oyyyo.....',
          'oyyyyooo..',
          '.oyyyyyyo.',
          '..oyyyyo..',
          '...oooo...',
        ],
      },
    },
  ],
};
