import type { ThemeArt } from './types';

const AUTUMN = {
  o: '#5b3520', // outline
  O: '#f08a3c', // pumpkin orange
  y: '#f9b56b', // orange highlight
  n: '#c0622b', // orange shade
  g: '#5e7a3a', // stem
  r: '#c94a2f', // maple red
  R: '#ef7a4f', // maple highlight
  b: '#7a4a2e', // dark brown
  B: '#b47a4f', // brown
  C: '#ecc896', // dough highlight
  c: '#fbe7c6', // cream
  h: '#f2b93b', // golden
  H: '#ffd970', // golden highlight
  w: '#fff8e8', // icing
  f: '#ffcf4a', // flame
  F: '#fff4c2', // flame core
} as const;

/** Autumn: cozy pumpkins, leaves and bakery treats. */
export const AUTUMN_THEME: ThemeArt = {
  board: {
    frame: '#b9774e',
    wash: '#f0d9bc',
    empty: '#fffaf2',
    emptyEdge: '#ddbb92',
    accent: '#d9692f',
    accentInk: '#ffffff',
  },
  items: [
    {
      id: 'pumpkin',
      name: 'Pumpkin',
      tile: '#cfdcb0',
      sprite: {
        palette: AUTUMN,
        rows: [
          '.....gg...',
          '....gg....',
          '.oooooooo.',
          'oyOnOOnOOo',
          'oyOnOOnOOo',
          'oOOnOOnOno',
          'oOOnOOnOno',
          '.oOnOOnOo.',
          '..oooooo..',
          '..........',
        ],
      },
    },
    {
      id: 'leaf',
      name: 'Maple Leaf',
      tile: '#f7dd8a',
      sprite: {
        palette: AUTUMN,
        rows: [
          '..........',
          '....rr....',
          '.r..rr..r.',
          '.rr.rr.rr.',
          'rrrrrrrrrr',
          '.rrrRRrrr.',
          '..rrRRrr..',
          '.rrrrrrrr.',
          '....bb....',
          '....b.....',
        ],
      },
    },
    {
      id: 'acorn',
      name: 'Acorn',
      tile: '#fbe9cc',
      sprite: {
        palette: AUTUMN,
        rows: [
          '.....o....',
          '....oo....',
          '..oooooo..',
          '.obBbBbBo.',
          'obBbBbBbBo',
          'oooooooooo',
          '.oCBBBBbo.',
          '.oCBBBBbo.',
          '..oBBBbo..',
          '...oooo...',
        ],
      },
    },
    {
      id: 'cinnamonRoll',
      name: 'Cinnamon Roll',
      tile: '#f6c4a6',
      sprite: {
        palette: AUTUMN,
        rows: [
          '..........',
          '..oooooo..',
          '.owwCCCwo.',
          'owCbbbbCCo',
          'oCbCwwCbCo',
          'oCbCbbCbCo',
          'oCbCCCCbwo',
          'oCCbbbbbCo',
          '.oCCCCCCo.',
          '..oooooo..',
        ],
      },
    },
    {
      id: 'croissant',
      name: 'Croissant',
      tile: '#d98a63',
      sprite: {
        palette: AUTUMN,
        rows: [
          '..........',
          '..........',
          '...oooo...',
          '..ohHHho..',
          '.ohbhhbho.',
          'ohbhhhhbho',
          'ohhbhhbhho',
          'oho....oho',
          '.o......o.',
          '..........',
        ],
      },
    },
    {
      id: 'candle',
      name: 'Candle',
      tile: '#8f5e40',
      sprite: {
        palette: AUTUMN,
        rows: [
          '....f.....',
          '...fFf....',
          '....b.....',
          '.oooooooo.',
          '.occcccco.',
          '.onnnnnno.',
          '.onwwwwno.',
          '.onwwwwno.',
          '.onnnnnno.',
          '.oooooooo.',
        ],
      },
    },
    {
      id: 'honey',
      name: 'Honey Jar',
      tile: '#9ec3bb',
      sprite: {
        palette: AUTUMN,
        rows: [
          '..........',
          '..oooooo..',
          '.orRrrRro.',
          '..oooooo..',
          '.ohHhhhho.',
          'owHHhhhhno',
          'ohHhhhhhno',
          'ohhhhhhhno',
          '.ohhhhhno.',
          '..oooooo..',
        ],
      },
    },
    {
      id: 'mapleCookie',
      name: 'Maple Cookie',
      tile: '#b5525e',
      sprite: {
        palette: AUTUMN,
        rows: [
          '..........',
          '..oooooo..',
          '.ocCCrCCo.',
          'oCCrCrCrBo',
          'oCCrrrrrBo',
          'oCCCrrrCBo',
          'oCCCCbCCBo',
          '.oCCCCCBo.',
          '..oooooo..',
          '..........',
        ],
      },
    },
  ],
};
