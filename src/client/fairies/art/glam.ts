import type { FairyArt } from '../../art/types';

/** Glam, the Sparkle Fairy: honey-blonde curls, a big pink bow and a love for sparkle. */
export const GLAM_ART: FairyArt = {
  palette: {
    O: '#8a5a32', // hair outline
    Y: '#f7cd68', // hair
    y: '#fde9a8', // hair highlight
    d: '#dea245', // hair shadow
    S: '#fde8df', // skin
    s: '#f4cdbf', // skin shade
    Q: '#c98b7d', // skin outline
    B: '#f8a9bd', // blush
    R: '#ef7f9f', // strong blush
    E: '#5a2c48', // lashes / pupil
    e: '#b45f9b', // iris
    i: '#ec9fcb', // iris glow
    W: '#ffffff', // eye sparkle / pearls
    M: '#e0607f', // mouth
    P: '#f2639c', // hot pink bow & heart
    p: '#fdb2cf', // bow shine
    Z: '#b2386d', // pink outline
    T: '#fbc8da', // top
    t: '#f3a2bf', // top shade
    K: '#f47fab', // skirt
    k: '#fcb7d0', // skirt ruffle
    N: '#ea5c93', // shoes
    G: '#ffe27a', // sparkle
    g: '#f0b23c', // sparkle edge
  },
  base: [
    '....................................',
    '....................................',
    '..............OOOOOOOOZZZ....ZZZ....',
    '............OOYYYYYYYYZpPZ..ZPpZ....',
    '..........OOyyyyyYYYYYZPPPZZPPPZ....',
    '...g.....OYyyYYYYyyYyyZPPPpPPPPZ....',
    '..gGg...OYyYYYYYYYYYYYZPPPZZPPPZ....',
    '...g...OYYYYYYYYYYYYYYZPPZPPZPPZ....',
    '......OYYYYYYYYYYYYYYYYZZYZZYZZ.....',
    '......OYYYYYYdYYYdYYYYdYYZPPZZ......',
    '.....OYYYYYYYdYYYdYYYYdYZPZYZPZ.....',
    '.....OYYYYYYYdYYYdYYYYdYZZYYYZZ.....',
    '.....OYYYYYYYdYYYdssYYdYYYYYYYO.....',
    '.....OYYYYYssssYYdsSsYYssYYYYYO.....',
    '.....OYYYYsSSSSsssSSSssSSsYYYYO.....',
    '.....OYYYYEEEEESSSSSSEEEEEYYYYO.....',
    '.....OYYYYsEWeESSSSSSEeWEsYYYYO.....',
    '.....OYYYYsEWeESSSSSSEeWEsYYYYO.....',
    '....OyyYYYsEeeESSSSSSEeeEsYYYyyO....',
    '...OYYYYYYsSiiSSSSSSSSiiSsYYYYYYO...',
    '...OYYYYYBBBSSSSSSSSSSSSBBBYYYYYO...',
    '...OYYdYYYYYsSSSMSSMSSSsYYYYYdYYO...',
    '...OddYYYYYYYsSSSMMSSSsYYYYYYYddO...',
    '...OyyYYYYYYYssssssssssYYYYYYYyyO...',
    '..OYYYYYYYYYYYYYssssYYYYYYYYYYYYYO..',
    '..OYYYYYYYYYYYYYsSSsYYYYYYYYYYYYYO..',
    '..OYYdYYYYTTTTQsSSSQTTTTTTYYYYdYYO..',
    '..OddYYYYTTTTTTWTWTWTTTTTTTYYYYddO..',
    '...OYyyYYtTTTTTTpTPTTTTTTTtYYyyYO...',
    '...OYYYYQSsQTTTTPPPTTTTTQsSQYYYYO...',
    '..OYYYYYQSsQTTTTTPTTTTTTQsSQYYYYYO..',
    '...OYYdYQSsQTttttttttttTQsSQYdYYO...',
    '...OddYYQSsQZZZZZZZZZZZZQsSQYYddO...',
    '...OYYYYQSSQKKKKKKKKKKKKQSSQYYYYO...',
    '...OYYYYYQQKKKkKKKKKKkKKKQQYYYYYO...',
    '...OdYYYYYKKKKkKKWKKKkKKKKYYYYYdO...',
    '...OYdYYYYKKKKkKKKKKKkKKWKYYYYdYO...',
    '....OYYYYKKWKkKKKKKKKKkKKKKYYYYO....',
    '.....OOOKKKKKkKKKKKKKKkKKKKKOOO.....',
    '.......ZkKkkKkkKkkKkkKkkKkkKZ.......',
    '........ZZZZZZssZZZZssZZZZZZ....G...',
    '.............QSSQ..QSSQ.............',
    '.............QSSQ..QSSQ.............',
    '.............ZSSZ..ZSSZ.............',
    '............ZNpNNZZNNpNZ............',
    '.............ZZZZ..ZZZZ.............',
    '....................................',
    '....................................',
  ],
  frames: {
    idle: {},
    sway: {
      1: '......................ZZZ....ZZZ....',
      2: '..............OOOOOOOOZpPZ..ZPpZ....',
      3: '............OOYYYYYYYYZPPPZZPPPZ....',
      4: '...g......OOyyyyyYYYYYZPPPpPPPPZ....',
      5: '...G.....OYyyYYYYyyYyyZPPPZZPPPZ....',
      6: '.gGWGg..OYyYYYYYYYYYYYZPPZPPZPPZ....',
      7: '...G...OYYYYYYYYYYYYYYYZZYZZ.ZZ.....',
      8: '...g..OYYYYYYYYYYYYYYYYYYZPPZZ......',
      9: '......OYYYYYYdYYYdYYYYdYZPZYZPZ.....',
      10: '.....OYYYYYYYdYYYdYYYYdYZZYYYZZ.....',
      11: '.....OYYYYYYYdYYYdYYYYdYYYYYYYO.....',
      33: '..OYYYYYQSSQKKKKKKKKKKKKQSSQYYYO....',
      34: '..OYYYYYYQQKKKkKKKKKKkKKKQQYYYYO....',
      35: '..OdYYYYYOKKKKkKKWKKKkKKKKYYYYdO....',
      36: '..OYdYYYYZKKKKkKKKKKKkKKWKYYYdYO....',
      37: '...OYYYYOKKWKkKKKKKKKKkKKKKYYYO.....',
      38: '....OOOOKKKKKkKKKKKKKKkKKKKKOO......',
      39: '.......ZkKkkKkkKkkKkkKkkKkkKZ...g...',
      40: '........ZZZZZZssZZZZssZZZZZZ...gWg..',
      41: '.............QSSQ..QSSQ.........g...',
    },
    blink: {
      15: '.....OYYYYsSSSSSSSSSSSSSSsYYYYO.....',
      16: '.....OYYYYsSSSSSSSSSSSSSSsYYYYO.....',
      17: '.....OYYYYsSSSSSSSSSSSSSSsYYYYO.....',
      18: '....OyyYYYESSSESSSSSSESSSEYYYyyO....',
      19: '...OYYYYYYsEEESSSSSSSSEEEsYYYYYYO...',
    },
    happy: {
      15: '.....OYYYYsSSSSSSSSSSSSSSsYYYYO.....',
      16: '.....OYYYYsSSSSSSSSSSSSSSsYYYYO.....',
      17: '.....OYYYYsSEESSSSSSSSEESsYYYYO.....',
      18: '....OyyYYYsESSESSSSSSESSEsYYYyyO....',
      19: '...OYYYYYYsSSSSSSSSSSSSSSsYYYYYYO...',
      20: '...OYYYYYRRRSSSSMSSMSSSSRRRYYYYYO...',
      21: '...OYYdYYYYYsSSSMRRMSSSsYYYYYdYYO...',
    },
  },
};
