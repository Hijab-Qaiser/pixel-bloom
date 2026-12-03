import type { ThemeArt } from './types';

const SEA = {
  o: '#5d4b86', // outline
  w: '#ffffff',
  l: '#ece3fb', // lilac light
  L: '#c3aef0', // lilac
  p: '#ffd3e4', // pink light
  P: '#f39ac0', // pink
  y: '#fff4d6', // pearl cream
  a: '#bdeff0', // aqua light
  A: '#6fc8d0', // aqua
  c: '#f28aa0', // coral
  C: '#c9607b', // coral shade
} as const;

/** Sea: dreamy iridescent ocean (shells, pearls, jellyfish). */
export const SEA_THEME: ThemeArt = {
  board: {
    frame: '#9d8ad6',
    wash: '#dcd7f4',
    empty: '#f9f8ff',
    emptyEdge: '#bcb3e6',
    accent: '#7a66c2',
    accentInk: '#ffffff',
  },
  items: [
    {
      id: 'scallop',
      name: 'Scallop Shell',
      tile: '#f9cfe0',
      sprite: {
        palette: SEA,
        rows: [
          '..........',
          '..oooooo..',
          '.oLlLlLlo.',
          'olLlLlLlLo',
          'olLwLlLlLo',
          'olLlLlLlLo',
          '.oLlLlLlo.',
          '..olLlLo..',
          '.oooLlooo.',
          '.oooooooo.',
        ],
      },
    },
    {
      id: 'pearl',
      name: 'Pearl',
      tile: '#a9e3e6',
      sprite: {
        palette: SEA,
        rows: [
          '..........',
          '...oooo...',
          '..owwyyo..',
          '.owwyyyyo.',
          '.owyyyypo.',
          '.oyyyyppo.',
          '.oyyyppLo.',
          '..oypLLo..',
          '...oooo...',
          '..........',
        ],
      },
    },
    {
      id: 'jellyfish',
      name: 'Jellyfish',
      tile: '#d9ccf5',
      sprite: {
        palette: SEA,
        rows: [
          '..........',
          '...oooo...',
          '..owllLo..',
          '.owllllLo.',
          '.olollolo.',
          'oLpLLLLpLo',
          '.oooooooo.',
          '..P.PP.P..',
          '.P..PP..P.',
          '.P.P..P.P.',
        ],
      },
    },
    {
      id: 'starfish',
      name: 'Starfish',
      tile: '#b9c8f5',
      sprite: {
        palette: SEA,
        rows: [
          '....oo....',
          '...oPPo...',
          '...oPwo...',
          'ooooPPoooo',
          'oPPPPPPPPo',
          '.oPwPPwPo.',
          '..oPPPPo..',
          '.oPPooPPo.',
          'oPPo..oPPo',
          'oo......oo',
        ],
      },
    },
    {
      id: 'conch',
      name: 'Conch',
      tile: '#f6f1fa',
      sprite: {
        palette: SEA,
        rows: [
          '....o.....',
          '...opo....',
          '...oPpo...',
          '..oPPpo...',
          '..oPpPpo..',
          '.oPPpPPpo.',
          '.oPpPPpPo.',
          'oPPPppPPPo',
          '.oowwwwoo.',
          '...oooo...',
        ],
      },
    },
    {
      id: 'coral',
      name: 'Coral',
      tile: '#c9f0df',
      sprite: {
        palette: SEA,
        rows: [
          'c..c...c..',
          'c.cc..c.c.',
          'cc.c.cc.c.',
          '.cc.cc.cc.',
          '..ccc.cc..',
          '...cccc...',
          '....cc....',
          '....cc....',
          '...CCCC...',
          '..CCCCCC..',
        ],
      },
    },
    {
      id: 'gem',
      name: 'Ocean Gem',
      tile: '#8c78cf',
      sprite: {
        palette: SEA,
        rows: [
          '..........',
          '..oooooo..',
          '.owwaaaAo.',
          'owaalaAAAo',
          'oooooooooo',
          '.oaaaAAAo.',
          '..oaAAAo..',
          '...oAAo...',
          '....oo....',
          '..........',
        ],
      },
    },
    {
      id: 'heartShell',
      name: 'Heart Shell',
      tile: '#fbe8a6',
      sprite: {
        palette: SEA,
        rows: [
          '.ooo..ooo.',
          'oPwPoopPpo',
          'oPpPpPpPpo',
          'oPpPpPpPpo',
          '.opPpPpPo.',
          '..oPpPpo..',
          '...opPo...',
          '..oooooo..',
          '..oLlLlo..',
          '..oooooo..',
        ],
      },
    },
  ],
};
