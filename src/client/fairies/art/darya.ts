import type { FairyArt } from '../../art/types';

/** Darya, the Tide Fairy: deep-sea curls, a seashell top and a turquoise tail, perched on her rock. */
export const DARYA_ART: FairyArt = {
  palette: {
    O: '#16294a', // hair outline
    H: '#2c5b8e', // hair
    h: '#4f9cb8', // hair teal highlight
    d: '#1f3f6b', // hair shadow
    S: '#fce3d6', // skin
    s: '#f2c7b6', // skin shade
    Q: '#c0877a', // skin outline
    B: '#f6aab8', // blush
    R: '#ee8098', // strong blush
    E: '#1d2f55', // lashes / pupil
    e: '#35aebd', // aqua iris
    i: '#9be6e6', // iris glow
    W: '#ffffff', // sparkle / shell
    M: '#d9667c', // mouth
    l: '#d6c6f0', // shell lilac stripe
    L: '#8a72b5', // shell outline
    T: '#3fb8a6', // tail
    t: '#86e0cd', // tail scale highlight
    D: '#2a8a86', // tail shadow
    X: '#1c5c62', // tail outline
    F: '#93dfd4', // fin
    f: '#c3a9ee', // fin lilac
    V: '#4f77a3', // fin outline
    K: '#56617f', // rock
    k: '#7783a6', // rock highlight
    N: '#3c445e', // rock shadow
    Z: '#2a3046', // rock outline
    A: '#f7a081', // starfish
    a: '#d9694f', // starfish outline
    b: '#8fd6e3', // bubble
  },
  base: [
    '....................................',
    '....................................',
    '...........OOOOOOOOOO...............',
    '.........OOHHHHHHHHHHOO.............',
    '........OHhhhHHHHHHhhHHO............',
    '.......OHhhHHhHHHHhHHaHHO...........',
    '......OHHHHHHHHHHHHHaWaHHO..........',
    '.....OHHHHHHHHHHHHHHHAHHHHO.....b...',
    '.....OHHHHHHHHHdHHHHaHaHHHO.........',
    '....OHHHHhHHHHHdHHHHhHHHHHHO........',
    '....OHHHHHHHHHHdHHHHHHHHHHHO........',
    '...OHHHHHHHHHHssHHHHHHHHHHHHO.......',
    '...OHHHHHHHHssSSssHHHHHHHHHHO.b.....',
    '...OHHHHHHssSSSSSSssHHHHHHHHOb.b....',
    '...OHHHHHsSSSSSSSSSSsHHHHHHHO.b.....',
    '...OHHHHEEEEESSSSSEEEEEsHHHHO.......',
    '...OHHHHsEWeESSSSSEeWESsHHHHO.......',
    '...OHHHHsEWeESSSSSEeWESsHHHHO.......',
    '...OhHHHsEeeESSSSSEeeESsHHHhO.......',
    '..OhHHHHsSiiSSSSSSSiiSSsHHHHhO......',
    '..OHHHHHBBSSSSSSSSSSSSBBHHHHHO......',
    '.OHHHHHHHHsSSSSMMSSSSsHHHHHHHHO.....',
    '..OHdHHHHHHsSSSSSSSSsHHHHHHdHO......',
    '.OddHHHHHHHssssssssssHHHHHHHddO.....',
    '..OhHHHHHHHHHHssssHHHHHHHHHHhO......',
    '.OhHHHHHHHHHHHsSSsHHHHHHHHHHHhO.....',
    '.OHHHHHHHQQQssSSSSssQQHHHHHHHHO.....',
    '.OHHdHHHQSsQLLLSSLLLQssQHHHdHHO.....',
    '.OddHHHHQSsQWlWLLWlWQsSQHHHHddO.....',
    '..OHhHHHQSsQWlWLLWlWQsSQHHHhHO......',
    '..OhHHHHQSsQLlLSSLlLQsSQHHHHhO......',
    '..OHHHHQSsQSSSSssSSSQsSQHHHHHO......',
    '..OHHdHQSsQtDtDtDtDtQsSQHHdHHO......',
    '..OddHHQSsQDTTTTTTTTQsSQHHHddO......',
    '...OHHQSsQXDTtTTtTTtQSSSQHHHO.......',
    '...OHHQSsQ.XDTDTTDTTDQQQHHHHO....VV.',
    '...OHHQSsQ..XDtTTtTTtTTtTHHHO...VFfV',
    '...OHQSSSQ...XXDTTDTTDTTDTHHO..VFfFV',
    '....O.QQQ......XXDtTTtTTtTVVV.VFfFV.',
    '........ZZZZZZZZZXXDTTDTTVFFfVFfFV..',
    '.....ZZZkkkkKKKKKKkkKDtTVFfFFfFfV...',
    '...ZZKkkKKKKKKKKKKKKKKKDVFFfFFfFFV..',
    '..ZKKKKKKKKKKKKKKKKKKKKKKVVFFfFFfFV.',
    '..ZKKKKKKKKKKKKKKKKKKKKKKKZVVVFFfFFV',
    '..ZKKKKKKKKKKKKKKKKKKKKKKKZ...VVVVVV',
    '...ZZKNNNNNNNNNNNNNNNNNKZZ..........',
    '.....ZZZKNNNNNNNNNNNKZZZ............',
    '........ZZZZZZZZZZZZZ...............',
  ],
  frames: {
    idle: {},
    sway: {
      7: '.....OHHHHHHHHHHHHHHHAHHHHO.........',
      10: '....OHHHHHHHHHHdHHHHHHHHHHHO..b.....',
      11: '...OHHHHHHHHHHssHHHHHHHHHHHHObWb....',
      13: '...OHHHHHHssSSSSSSssHHHHHHHHO.......',
      14: '...OHHHHHsSSSSSSSSSSsHHHHHHHO.......',
      16: '...OHHHHsEWeESSSSSEeWESsHHHHO..b....',
      22: '..OHdHHsHHHsSSSSSSSSsHHHHHHdHO......',
      33: '..OddHHQSsQDTTTTTTTTQsSQHHHddHO.....',
      34: '..OHHHQSsQXDTtTTtTTtQSSSQHHHHHHO....',
      35: '..OHHHQSsQ.XDTDTTDTTDQQQXOHHHHHO..VV',
      36: '..OHHHQSsQ..XDtTTtTTtTTtTXHHHHHO.VfV',
      37: '..OHHQSSSQ...XXDTTDTTDTTDTHHHHHVVFfV',
      38: '...OO.QQQ......XXDtTTtTTtTVVVOVFfFV.',
      43: '..ZKKKKKKKKKKKKKKKKKKKKKKKZVVFFfFFV.',
      44: '..ZKKKKKKKKKKKKKKKKKKKKKKKZ..VVVVV..',
    },
    blink: {
      15: '...OHHHHsSSSSSSSSSSSSsssHHHHO.......',
      16: '...OHHHHsSSSSSSSSSSSSSSsHHHHO.......',
      17: '...OHHHHsSSSSSSSSSSSSSSsHHHHO.......',
      18: '...OhHHHESSSESSSSSESSSEsHHHhO.......',
      19: '..OhHHHHsEEESSSSSSSEEESsHHHHhO......',
    },
    happy: {
      15: '...OHHHHsSSSSSSSSSSSSsssHHHHO.......',
      16: '...OHHHHsSSSSSSSSSSSSSSsHHHHO.......',
      17: '...OHHHHsSEESSSSSSSEESSsHHHHO.......',
      18: '...OhHHHsESSESSSSSESSESsHHHhO.......',
      19: '..OhHHHHsSSSSSSSSSSSSSSsHHHHhO......',
      20: '..OHHHHHRRSSSSMSSMSSSSRRHHHHHO......',
      21: '.OHHHHHHHHsSSSMRRMSSSsHHHHHHHHO.....',
      22: '..OHdHHHHHHsSSSMMSSSsHHHHHHdHO......',
    },
  },
};
