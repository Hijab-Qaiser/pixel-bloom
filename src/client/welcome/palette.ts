export type Palette = Readonly<Record<string, string>>;

/** Butterfly & rosebud border, transcribed from the bead-chart reference. */
export const BORDER_PALETTE: Palette = {
  k: '#3d3539', // charcoal leaves
  w: '#6e1238', // deep wine outline
  m: '#b02d66', // raspberry
  p: '#eda8c2', // blush pink
};

/**
 * Avatar colours. Tweak the "avatar" group to match your Reddit avatar
 * (skin, hair and eye colour) – the outfit stays kawaii pink & grey.
 */
export const GIRL_PALETTE: Palette = {
  // --- avatar: hair ---
  H: '#7d5546', // hair
  h: '#a0715d', // hair highlight
  d: '#5c3b32', // hair shadow
  O: '#4b2e29', // hair / antenna outline
  A: '#4b2e29', // Snoo antenna stalk
  // --- avatar: skin & face ---
  S: '#fde9e2', // skin
  s: '#f5d2c8', // skin shade
  Q: '#c48a7e', // skin outline
  B: '#f6aab9', // blush
  M: '#e3828f', // mouth
  E: '#3b2a24', // lashes / pupil
  e: '#86664f', // iris
  i: '#b89272', // iris glow
  W: '#ffffff', // eye sparkle
  // --- outfit ---
  T: '#fbd9e1', // pink blouse
  t: '#f1bccb', // blouse shade
  U: '#d98aa1', // blouse outline
  K: '#2e2427', // polka dots
  w: '#fffaf6', // collar & socks
  G: '#6c7476', // grey skirt
  g: '#565d5f', // skirt hem
  V: '#3f4547', // skirt outline
  Y: '#a3a3a6', // shoes
  y: '#77777b', // shoe sole
  X: '#55555a', // shoe outline
  // --- accessories ---
  P: '#f2789f', // heart clip & antenna heart
  p: '#fcc4d6', // heart shine
  Z: '#b94a73', // heart outline
};

export const HEART_ROWS: readonly string[] = [
  '.ZZ.ZZ.',
  'ZPpZPPZ',
  'ZPPPPPZ',
  '.ZPPPZ.',
  '..ZPZ..',
  '...Z...',
];
