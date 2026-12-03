import type { FairyArt } from '../../art/types';

/** Kiro, the Moonlit Ghost: a witch hat with a pink bow, a purple rose and a wavy hem. 36×48 grid, "." is transparent. */
export const KIRO_ART: FairyArt = {
  palette: {
    "O": '#5b4475', // body outline
    "P": '#f8f3fd', // ghost
    "p": '#e6dbf4', // ghost shade
    "q": '#cdbbe6', // ghost deep shade
    "T": '#3e2755', // hat
    "t": '#5f3f80', // hat shine
    "u": '#25163a', // hat outline
    "K": '#f59cc3', // bow
    "k": '#d8709f', // bow shade
    "E": '#36203f', // eye
    "e": '#6f4b9a', // iris
    "i": '#a988cf', // iris glow
    "W": '#ffffff', // eye sparkle
    "B": '#f8b4d0', // blush
    "M": '#8a4a72', // mouth
    "m": '#f08bb0', // tongue
    "R": '#9a62d0', // rose
    "r": '#c49cec', // rose light
    "v": '#5d3191', // rose dark / outline
    "G": '#73b46d', // stem
    "g": '#4b8550', // leaf / stem outline
    "S": '#f3c6d8', // ground shadow
  },
  base: [
    '......................uu............',
    '....................uuTTu...........',
    '...................uTTTu............',
    '..................uTTTu.............',
    '..................uTtTu.............',
    '.................uTtTTTu............',
    '.................uTtTTTu............',
    '...............uuTtTTTTTu...........',
    '........uu...uuTtTTTTTTTu...........',
    '.......uKKu.uKKtTTTTTTTTTu..........',
    '.......uKkKuKkKtTTTTTTTTTu..........',
    '.......uKKKkKKKKKKKKKKKKKKu.........',
    '.......uKkKTKkKkkkkkkkkkkku.........',
    '.......uKKuTkKKTTTTTTTTTTTuu........',
    '.....uuuuTTTTTTTTTTTTTTTTTTTuuuu....',
    '....uTTTttttttttTTTTTTTTTTTTTTTTu...',
    '....uTTTTTTTTTTTTTTTTTTTTTTTTTTTu...',
    '.....uuuuTTTTTTTTTTTTTTTTTTTuuuu....',
    '.........uqqqqqqqqqqqqqqqqqu.vvv....',
    '..........OPppppppppppppppO.vRRRv...',
    '.........OPPPPPPPPPPPPPPPppvRrvrRv..',
    '.........OPPPPPPPPPPPPPPPppvRvRrRv..',
    '........OPPPEEPPPPPPPPEEPPppRRvRRv..',
    '........OPEEWeEPPPPPPEWeEEppvRgRv...',
    '........OPPEeeEPPPPPPEeeEPppOvgv....',
    '........OPPEiWEPPPPPPEiWEPppOgGgg...',
    '........OPPPEEPPPPPPPPEEPPppOgGGGg..',
    '........OBBBPPPPMPPPMPPPPBBBOgGGgg..',
    '......OOOPPPPPPPPMMMPPPPPPppOgGgg...',
    '.....OPPPPPPPPPPPPPPPPPPPPpPPPPO....',
    '....OPPPPPPPPPPPPPPPPPPPPPPPPPpPO...',
    '.....OPPPPPPPPPPPPPPPPPPPPPPPppO....',
    '......OOPPPPPPPPPPPPPPPPPPPppOO.....',
    '.......OPPPPPPPPPPPPPPPPPPPppO......',
    '.......OPPPPPPPPPPPPPPPPPPPppO......',
    '......OPPPPPPPPPPPPPPPPPPPPPppO.....',
    '......OPPPPPPPPPPPPPPPPPPPPPppO.....',
    '.....OpPPPPPpPPPPPpPPPPPpPPPppO.....',
    '....OpqpPPPPqpPPPPqpPPPPqpPPppO.....',
    '...OqqOqpPPpOqpPPpOqpPppOqpPppO.....',
    '....OO.OqppqOOqppqOOqppqOOqppqO.....',
    '........OqqO..OqqO..OqqO..OqqO......',
    '.........OO....OO....OO....OO.......',
    '....................................',
    '...........SSSSSSSSSSSSSSS..........',
    '.........SSSSSSSSSSSSSSSSSSS........',
    '....................................',
    '....................................',
  ],
  frames: {
    idle: {},
    sway: {
      0: '....................................',
      1: '......................uu............',
      2: '....................uuTTu...........',
      3: '...................uTTTu............',
      4: '..................uTTTu.............',
      18: '.........uqqqqqqqqqqqqqqqqqu..vvv...',
      19: '..........OPppppppppppppppO..vRRRv..',
      20: '.........OPPPPPPPPPPPPPPPppOvRrvrRv.',
      21: '.........OPPPPPPPPPPPPPPPppOvRvRrRv.',
      22: '........OPPPEEPPPPPPPPEEPPppvRRvRRv.',
      23: '........OPEEWeEPPPPPPEWeEEppOvRgRv..',
      24: '........OPPEeeEPPPPPPEeeEPppOgggv...',
      37: '......OPPPpPPPPPpPPPPPpPPPPPppO.....',
      38: '.....OpPPPqpPPPPqpPPPPqpPPPPqpO.....',
      39: '....OqqPPpOqpPPpOqpPppOqpPppOqO.....',
      40: '.....OOppqOOqppqOOqppqOOqppqOO......',
      41: '......OqqO..OqqO..OqqO..OqqO........',
      42: '.......OO....OO....OO....OO.........',
    },
    blink: {
      22: '........OPPPPPPPPPPPPPPPPPppRRvRRv..',
      23: '........OPPPPPPPPPPPPPPPPPppvRgRv...',
      24: '........OPEEPPEPPPPPPEPPEEppOvgv....',
      25: '........OPPPEEPPPPPPPPEEPPppOgGgg...',
      26: '........OPPPPPPPPPPPPPPPPPppOgGGGg..',
    },
    happy: {
      22: '........OPPPPPPPPPPPPPPPPPppRRvRRv..',
      23: '........OPPPEEPPPPPPPPEEPPppvRgRv...',
      24: '........OPPEPPEPPPPPPEPPEPppOvgv....',
      25: '........OPPPPPPPPPPPPPPPPPppOgGgg...',
      26: '........OPPPPPPPPPPPPPPPPPppOgGGGg..',
      27: '........OBBBBPPPMMMMMPPPBBBBOgGGgg..',
      28: '......OOOPPPPPPPPMmMPPPPPPppOgGgg...',
    },
  },
};
