import { BOW_ROWS, BUTTERFLY_ROWS, CHERRY_ROWS, HEART_ROWS } from './outlines';
import type { ThemeArt } from './types';

/** Standard: glossy pink & black Y2K glam (bows, gems, disco). */
export const STANDARD_THEME: ThemeArt = {
  board: {
    frame: '#3a2a36',
    wash: '#ecd5e1',
    empty: '#fff8fb',
    emptyEdge: '#d9b3c6',
    accent: '#e8559a',
    accentInk: '#ffffff',
  },
  items: [
    {
      id: 'bow',
      name: 'Glam Bow',
      tile: '#e8559a',
      sprite: { rows: BOW_ROWS, palette: { o: '#7a1f4a', f: '#fde0ec', k: '#f7a6c9', w: '#ffffff' } },
    },
    {
      id: 'star',
      name: 'Y2K Star',
      tile: '#2f2430',
      sprite: {
        palette: { s: '#e6e0ea', P: '#f06aa6', p: '#ffc2dc' },
        rows: [
          '....ss....',
          '...sPPs...',
          '...sPPs...',
          'ssssPPssss',
          'sPPPppPPPs',
          '.sPPppPPs.',
          '..sPPPPs..',
          '.sPPPPPPs.',
          'sPPs..sPPs',
          'ss......ss',
        ],
      },
    },
    {
      id: 'heartGem',
      name: 'Ruby Heart',
      tile: '#d9d3de',
      sprite: { rows: HEART_ROWS, palette: { o: '#4a1a2c', f: '#e0335c', k: '#ff9ab0', w: '#ffffff', s: '#a8173f' } },
    },
    {
      id: 'butterfly',
      name: 'Pink Butterfly',
      tile: '#f9c3da',
      sprite: {
        rows: BUTTERFLY_ROWS,
        palette: { o: '#2b1d28', f: '#e8559a', w: '#ffffff', k: '#2b1d28', s: '#f7a6c9' },
      },
    },
    {
      id: 'cherries',
      name: 'Cherries',
      tile: '#fff3f7',
      sprite: { rows: CHERRY_ROWS, palette: { o: '#4a1a2c', f: '#c41d4a', w: '#ff8fa8', s: '#8a1236', g: '#2b1d28' } },
    },
    {
      id: 'disco',
      name: 'Disco Ball',
      tile: '#8a3260',
      sprite: {
        palette: { o: '#2b1d28', w: '#ffffff', s: '#dcd6e0', S: '#9d95a3', h: '#e6e0ea' },
        rows: [
          '....hh....',
          '..oooooo..',
          '.owwsSsSo.',
          'owwsSsSsSo',
          'owsSsSsSso',
          'osSsSsSsSo',
          'oSsSsSsSSo',
          '.oSsSsSSo.',
          '..oooooo..',
          '..........',
        ],
      },
    },
    {
      id: 'shades',
      name: 'Pink Shades',
      tile: '#f4d58a',
      sprite: {
        palette: { o: '#2b1d28', P: '#f06aa6', p: '#ffc2dc', w: '#ffffff' },
        rows: [
          '..........',
          '..........',
          'oooooooooo',
          'owPPoowPPo',
          'oPPPooPPPo',
          'oPPpooPPpo',
          'opppoopppo',
          '.ooo..ooo.',
          '..........',
          '..........',
        ],
      },
    },
    {
      id: 'handbag',
      name: 'Heart Handbag',
      tile: '#a9d8f2',
      sprite: {
        palette: { o: '#2b1d28', P: '#f06aa6', k: '#c23a7c', w: '#ffffff', h: '#f2c94c' },
        rows: [
          '...oooo...',
          '..o....o..',
          '..o....o..',
          '.ooo..ooo.',
          'oPwPooPPPo',
          'oPPPhhPPko',
          'oPPPPPPPko',
          '.oPPPPPko.',
          '..oPPPko..',
          '...oooo...',
        ],
      },
    },
  ],
};
