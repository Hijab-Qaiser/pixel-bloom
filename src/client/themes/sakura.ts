import { BOW_ROWS, CHERRY_ROWS } from './outlines';
import type { ThemeArt } from './types';

const SAKURA = {
  o: '#a14d6e', // rose outline
  P: '#f08bb0', // pink
  p: '#fcc6da', // light pink
  w: '#ffffff',
  r: '#e0475f', // strawberry red
  R: '#ff8a98', // red highlight
  g: '#6cbf78', // leaf
  y: '#ffd86b', // yellow
  c: '#fff3e0', // cream
  k: '#5c3346', // boba
} as const;

/** Sakura: pastel pink kawaii blossoms and sweets. */
export const SAKURA_THEME: ThemeArt = {
  board: {
    frame: '#ee8fb4',
    wash: '#f7cddd',
    empty: '#fff7fa',
    emptyEdge: '#e9a9c2',
    accent: '#dc5a8c',
    accentInk: '#ffffff',
  },
  items: [
    {
      id: 'blossom',
      name: 'Cherry Blossom',
      tile: '#fff0f6',
      sprite: {
        palette: SAKURA,
        rows: [
          '...o..o...',
          '..oPooPo..',
          '.ooPPPPoo.',
          'oPPPppPPPo',
          'oPPpyypPPo',
          '.oPpyypPo.',
          '.oPPppPPo.',
          'oPPPooPPPo',
          'oPPo..oPPo',
          '.oo....oo.',
        ],
      },
    },
    {
      id: 'cherries',
      name: 'Pink Cherries',
      tile: '#f7b3cb',
      sprite: { rows: CHERRY_ROWS, palette: { o: '#a14d6e', f: '#ff6f96', w: '#ffd0de', s: '#d9406c', g: '#4f9a5a' } },
    },
    {
      id: 'bow',
      name: 'Sweet Bow',
      tile: '#e57fa5',
      sprite: { rows: BOW_ROWS, palette: { o: '#8f3a5e', f: '#fff0f6', k: '#fcc6da', w: '#ffffff' } },
    },
    {
      id: 'strawberry',
      name: 'Strawberry',
      tile: '#cdeedd',
      sprite: {
        palette: SAKURA,
        rows: [
          '....gg....',
          '..gggggg..',
          '.orrggrro.',
          'orRrrrryro',
          'oRyrrryrro',
          'orrryrrrro',
          '.oryrrryo.',
          '..orrrro..',
          '...orro...',
          '....oo....',
        ],
      },
    },
    {
      id: 'macaron',
      name: 'Macaron',
      tile: '#e1cdf3',
      sprite: {
        palette: SAKURA,
        rows: [
          '..........',
          '..oooooo..',
          '.oPwPPPPo.',
          'oPPPPPPPPo',
          'occcccccco',
          'oooooooooo',
          'oPPPPPPPPo',
          '.oPPPPPPo.',
          '..oooooo..',
          '..........',
        ],
      },
    },
    {
      id: 'boba',
      name: 'Boba Tea',
      tile: '#fcd3c1',
      sprite: {
        palette: SAKURA,
        rows: [
          '......P...',
          '.....P....',
          '.ooooPooo.',
          '.oppppppo.',
          '.opwppppo.',
          '..oppppo..',
          '..okpkpo..',
          '..opkkpo..',
          '...oooo...',
          '..........',
        ],
      },
    },
    {
      id: 'bunny',
      name: 'Pink Bunny',
      tile: '#bfe0f5',
      sprite: {
        palette: SAKURA,
        rows: [
          '..oo..oo..',
          '.opPooPpo.',
          '.opPooPpo.',
          '.oppppppo.',
          'opwppppppo',
          'oppkppkppo',
          'oPppPPppPo',
          '.oppppppo.',
          '..oooooo..',
          '..........',
        ],
      },
    },
    {
      id: 'cupcake',
      name: 'Sakura Cupcake',
      tile: '#fbe7a1',
      sprite: {
        palette: SAKURA,
        rows: [
          '...oPPo...',
          '..oPyyPo..',
          '.oopPPpoo.',
          '.opwppppo.',
          'oppppppppo',
          'oooooooooo',
          '.oPwPwPwo.',
          '.oPwPwPwo.',
          '..oPwPwo..',
          '..oooooo..',
        ],
      },
    },
  ],
};
