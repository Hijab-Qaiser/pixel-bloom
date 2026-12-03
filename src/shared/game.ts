// Static game definitions shared by the client and the server.

export const THEME_IDS = [
  'standard',
  'sakura',
  'freshGreen',
  'sea',
  'autumn',
  'snow',
] as const;
export type ThemeId = (typeof THEME_IDS)[number];

export const FAIRY_IDS = ['haya', 'kiro', 'glam', 'darya'] as const;
export type FairyId = (typeof FAIRY_IDS)[number];

export const ITEM_IDS = [
  'swap',
  'bomb',
  'lineBomb',
  'undo',
  'scoreBoost',
  'staminaOne',
  'staminaFive',
  'fairyShard',
] as const;
export type ItemId = (typeof ITEM_IDS)[number];

export const GAME_MODES = ['daily', 'stages', 'endless'] as const;
export type GameMode = (typeof GAME_MODES)[number];

export const MISSION_SCOPES = [
  'achievements',
  'daily',
  'weekly',
  'monthly',
] as const;
export type MissionScope = (typeof MISSION_SCOPES)[number];

export const DEFAULT_THEME: ThemeId = 'standard';
/** Haya, the welcome-screen girl, is every player's starter companion. */
export const DEFAULT_FAIRY: FairyId = 'haya';

/** Planned stage count. Stage layouts arrive with the puzzle mechanics. */
export const STAGE_COUNT = 12;

/** First day of the shared daily challenge, used to number each puzzle. */
export const DAILY_EPOCH = '2026-12-01';

export type FairyDefinition = {
  id: FairyId;
  name: string;
  kind: string;
  title: string;
  bio: string;
  /** Fairy Shards needed to befriend. 0 means unlocked from the start. */
  cost: number;
  /** Planned gameplay perk; activates once puzzle mechanics exist. */
  perk: string;
};

export const FAIRIES: Record<FairyId, FairyDefinition> = {
  haya: {
    id: 'haya',
    name: 'Haya',
    kind: 'Starter',
    title: 'Bloom Fairy',
    bio: 'Your very first friend in the garden: a cheerful bloomer in a polka-dot blouse, with a heart clip in her hair.',
    cost: 0,
    perk: 'Score +3%',
  },
  kiro: {
    id: 'kiro',
    name: 'Kiro',
    kind: 'Ghost',
    title: 'Moonlit Ghost',
    bio: 'A shy lavender ghost in a big witch hat who collects purple roses after midnight.',
    cost: 20,
    perk: 'Combo Grace +1',
  },
  glam: {
    id: 'glam',
    name: 'Glam',
    kind: 'Glam',
    title: 'Sparkle Fairy',
    bio: 'A sparkly blonde trendsetter who never leaves home without her signature pink bow.',
    cost: 40,
    perk: 'Shard drops +10%',
  },
  darya: {
    id: 'darya',
    name: 'Darya',
    kind: 'Mermaid',
    title: 'Tide Fairy',
    bio: 'A dreamy mermaid who hums with the waves and keeps seashells for luck.',
    cost: 60,
    perk: 'Line clears +5%',
  },
};

export type ItemDefinition = {
  id: ItemId;
  name: string;
  description: string;
  /** Where the item can be used once gameplay is live. */
  usage: string;
};

export const ITEMS: Record<ItemId, ItemDefinition> = {
  swap: {
    id: 'swap',
    name: 'Swap',
    description: 'Trade your three upcoming pieces for a fresh set.',
    usage: 'In play',
  },
  bomb: {
    id: 'bomb',
    name: 'Bomb',
    description: 'Clear a 3×3 patch of the board.',
    usage: 'In play',
  },
  lineBomb: {
    id: 'lineBomb',
    name: 'Line Bomb',
    description: 'Clear one full row or column.',
    usage: 'In play',
  },
  undo: {
    id: 'undo',
    name: 'Undo',
    description: 'Take back your last placement.',
    usage: 'In play',
  },
  scoreBoost: {
    id: 'scoreBoost',
    name: 'Score Boost',
    description: 'Earn 1.5× points for the next game.',
    usage: 'Before a game',
  },
  staminaOne: {
    id: 'staminaOne',
    name: 'Stamina +1',
    description: 'Restore one stamina heart for Stages.',
    usage: 'Stages',
  },
  staminaFive: {
    id: 'staminaFive',
    name: 'Stamina +5',
    description: 'Restore five stamina hearts for Stages.',
    usage: 'Stages',
  },
  fairyShard: {
    id: 'fairyShard',
    name: 'Fairy Shard',
    description: 'Glittering keepsakes used to befriend new fairies.',
    usage: 'Fairies',
  },
};

export type ThemeDefinition = {
  id: ThemeId;
  name: string;
  /** Placeholder swatches until the illustrated item set is delivered. */
  swatches: readonly string[];
  /** Soft wash behind the preview and the board. */
  wash: string;
};

export const THEMES: Record<ThemeId, ThemeDefinition> = {
  standard: {
    id: 'standard',
    name: 'Standard',
    swatches: ['#f4a3b5', '#a8e3cf', '#a9c8f2', '#fbe08e', '#f7b38f'],
    wash: '#fbf1ea',
  },
  sakura: {
    id: 'sakura',
    name: 'Sakura',
    swatches: ['#f29bb6', '#fbe3a4', '#a5d9b9', '#fcd3df', '#d3b6ec'],
    wash: '#fdf0f4',
  },
  freshGreen: {
    id: 'freshGreen',
    name: 'Fresh Green',
    swatches: ['#9fd88f', '#e6ef9a', '#8fd0b2', '#c3e58a', '#f2df8f'],
    wash: '#f2f8ea',
  },
  sea: {
    id: 'sea',
    name: 'Sea',
    swatches: ['#8cc3ef', '#a7e2df', '#a3a9ec', '#7fd5d0', '#f4dd96'],
    wash: '#edf5fb',
  },
  autumn: {
    id: 'autumn',
    name: 'Autumn',
    swatches: ['#ef9a63', '#f6cf86', '#d99476', '#f2b96e', '#b8c486'],
    wash: '#fbf0e6',
  },
  snow: {
    id: 'snow',
    name: 'Snow',
    swatches: ['#aac4f0', '#c3b0ec', '#e2b6e3', '#9fdde0', '#f2b9c8'],
    wash: '#f1f3fb',
  },
};
