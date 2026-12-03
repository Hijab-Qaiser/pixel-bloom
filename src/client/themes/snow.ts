import type { ThemeArt } from './types';

const SNOW = {
  o: '#33405c', // navy outline
  b: '#7f9fca', // blue
  B: '#5577a8', // deep blue
  l: '#c8dcf4', // icy
  w: '#ffffff',
  c: '#f6ecdc', // cream
  g: '#5f9a78', // pine
  k: '#7a5240', // trunk
  n: '#f29a4a', // beak
  p: '#f6b3bf', // blush
  K: '#a8755a', // light wood
  y: '#ffd66e', // lamp glow
  Y: '#fff4c4', // glow core
} as const;

/** Snow: cozy winter in icy blue with warm cocoa. */
export const SNOW_THEME: ThemeArt = {
  board: {
    frame: '#7391c2',
    wash: '#d3dff1',
    empty: '#f8fbff',
    emptyEdge: '#b2c5e3',
    accent: '#4d6fa3',
    accentInk: '#ffffff',
  },
  items: [
    {
      id: 'snowflake',
      name: 'Snowflake',
      tile: '#7f9fca',
      sprite: {
        palette: SNOW,
        rows: [
          '....ww....',
          '.w..ww..w.',
          '..w.ww.w..',
          '...wwww...',
          'wwwwllwwww',
          'wwwwllwwww',
          '...wwww...',
          '..w.ww.w..',
          '.w..ww..w.',
          '....ww....',
        ],
      },
    },
    {
      id: 'mitten',
      name: 'Mitten',
      tile: '#f7faff',
      sprite: {
        palette: SNOW,
        rows: [
          '..........',
          '....oooo..',
          '...obbbbo.',
          '.oobbwbbo.',
          'obbobbbbo.',
          'obbbbwbbo.',
          '.obbbbbbo.',
          '..oooooo..',
          '..owlwlo..',
          '..oooooo..',
        ],
      },
    },
    {
      id: 'beanie',
      name: 'Beanie',
      tile: '#c8dcf4',
      sprite: {
        palette: SNOW,
        rows: [
          '...oooo...',
          '...owwo...',
          '..oooooo..',
          '.obbBbbBo.',
          'obbBbbBbbo',
          'obbBbbBbbo',
          'oooooooooo',
          'olwlwlwlwo',
          'oooooooooo',
          '..........',
        ],
      },
    },
    {
      id: 'cocoa',
      name: 'Cocoa Mug',
      tile: '#efdfca',
      sprite: {
        palette: SNOW,
        rows: [
          '...ooo....',
          '..owwwo...',
          '.owwwwwo..',
          'ooooooooo.',
          'obbbbbbooo',
          'obbwbbbo.o',
          'obwwwbbo.o',
          'obbwbbbooo',
          'obbbbbbo..',
          '.oooooo...',
        ],
      },
    },
    {
      id: 'pine',
      name: 'Snowy Pine',
      tile: '#b4d6c4',
      sprite: {
        palette: SNOW,
        rows: [
          '....oo....',
          '...owwo...',
          '..oggggo..',
          '..owwwwo..',
          '.oggggggo.',
          '.owwwwwwo.',
          'oggggggggo',
          'oooooooooo',
          '....kk....',
          '....kk....',
        ],
      },
    },
    {
      id: 'penguin',
      name: 'Penguin',
      tile: '#b9bcec',
      sprite: {
        palette: SNOW,
        rows: [
          '...oooo...',
          '..oooooo..',
          '.oowwwwoo.',
          '.owowwowo.',
          '.opwnnwpo.',
          'ooowwwwooo',
          '.oowwwwoo.',
          '..owwwwo..',
          '...oooo...',
          '..nn..nn..',
        ],
      },
    },
    {
      id: 'cabin',
      name: 'Snowy Cabin',
      tile: '#e8a9b4',
      sprite: {
        palette: SNOW,
        rows: [
          '....oo....',
          '...owwo...',
          '..owwwwo..',
          '.owwwwlwo.',
          'owwwwwwllo',
          'oooooooooo',
          '.okkkkkko.',
          '.oKyyKkKo.',
          '.oKyyKkKo.',
          '.oooooooo.',
        ],
      },
    },
    {
      id: 'lantern',
      name: 'Lantern',
      tile: '#8a5f4c',
      sprite: {
        palette: SNOW,
        rows: [
          '...oooo...',
          '...o..o...',
          '..oooooo..',
          '.oBBBBBBo.',
          '..oyyyyo..',
          '..oyYYyo..',
          '..oyYYyo..',
          '..oyyyyo..',
          '.oBBBBBBo.',
          '..oooooo..',
        ],
      },
    },
  ],
};
