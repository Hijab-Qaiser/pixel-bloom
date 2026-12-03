// Shared 10×10 silhouettes that several themes recolour. Letters are roles,
// not colours: each theme supplies its own palette for them.
//   o outline · f fill · k knot/body · w shine · s shade · g stem

export const BOW_ROWS: readonly string[] = [
  '..........',
  'oo......oo',
  'owoo..oofo',
  'offfoofffo',
  'offokkoffo',
  'offokkoffo',
  'offfoofffo',
  'ofooffoofo',
  'oo.offo.oo',
  '...o..o...',
];

export const BUTTERFLY_ROWS: readonly string[] = [
  '..o....o..',
  'oo.o..o.oo',
  'offokkoffo',
  'ofwfkkfwfo',
  'offfkkfffo',
  '.offkkffo.',
  '.osfkkfso.',
  'ossokkosso',
  'osso..osso',
  '.oo....oo.',
];

export const HEART_ROWS: readonly string[] = [
  '..........',
  '.ooo..ooo.',
  'offfooffso',
  'ofwkffffso',
  'ofkfffffso',
  '.offfffso.',
  '..offfso..',
  '...ofso...',
  '....oo....',
  '..........',
];

export const CHERRY_ROWS: readonly string[] = [
  '.....ggg..',
  '....g..g..',
  '...g...g..',
  '..g....g..',
  '.ooo..ooo.',
  'owffoowffo',
  'offfoofffo',
  'osffoosffo',
  '.ooo..ooo.',
  '..........',
];
