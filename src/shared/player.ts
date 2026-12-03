import {
  DEFAULT_FAIRY,
  DEFAULT_THEME,
  FAIRY_IDS,
  ITEM_IDS,
  MISSION_SCOPES,
  THEME_IDS,
  type FairyId,
  type ItemId,
  type MissionScope,
  type ThemeId,
} from './game';
import {
  MISSIONS,
  buildMissionView,
  type MissionCounters,
  type MissionScopeView,
} from './missions';
import { dailyPuzzleNumber, dayKey, nextReset, periodKey } from './time';

export type Inventory = Record<ItemId, number>;

export type PlayerRecords = {
  endlessBest: number;
  stagesCleared: number;
  /** Best score in today's shared Daily Challenge, if played today. */
  dailyBest: { dateKey: string; score: number } | null;
};

export type PlayerProfile = {
  themeId: ThemeId;
  equippedFairy: FairyId;
  unlockedFairies: FairyId[];
  /** Non-default themes the player has applied at least once. */
  themesTried: ThemeId[];
  inventory: Inventory;
  records: PlayerRecords;
};

export type DailyInfo = {
  dateKey: string;
  puzzleNumber: number;
  resetsAt: string;
};

export type PlayerSnapshot = {
  username: string | null;
  /** True when nobody is logged in; progress is not saved. */
  isGuest: boolean;
  profile: PlayerProfile;
  missions: Record<MissionScope, MissionScopeView>;
  daily: DailyInfo;
};

// ---------- guards (no casts: every value is checked) ----------

export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export const isThemeId = (value: unknown): value is ThemeId =>
  THEME_IDS.some((id) => id === value);

export const isFairyId = (value: unknown): value is FairyId =>
  FAIRY_IDS.some((id) => id === value);

/** Fairy ids from earlier builds, mapped so saved progress carries over. */
const LEGACY_FAIRY_IDS: Readonly<Record<string, FairyId>> = {
  noor: 'haya',
  wisp: 'kiro',
  bonbon: 'glam',
  marina: 'darya',
};

const migrateFairyId = (value: unknown): unknown =>
  typeof value === 'string' ? (LEGACY_FAIRY_IDS[value] ?? value) : value;

export const isItemId = (value: unknown): value is ItemId =>
  ITEM_IDS.some((id) => id === value);

export const isMissionScope = (value: unknown): value is MissionScope =>
  MISSION_SCOPES.some((scope) => scope === value);

const toCount = (value: unknown): number =>
  typeof value === 'number' && Number.isFinite(value) && value > 0
    ? Math.floor(value)
    : 0;

export const emptyInventory = (): Inventory => ({
  swap: 0,
  bomb: 0,
  lineBomb: 0,
  undo: 0,
  scoreBoost: 0,
  staminaOne: 0,
  staminaFive: 0,
  fairyShard: 0,
});

/** A brand-new player: only Haya is unlocked, nothing else is pre-filled. */
export const defaultProfile = (): PlayerProfile => ({
  themeId: DEFAULT_THEME,
  equippedFairy: DEFAULT_FAIRY,
  unlockedFairies: [DEFAULT_FAIRY],
  themesTried: [],
  inventory: emptyInventory(),
  records: { endlessBest: 0, stagesCleared: 0, dailyBest: null },
});

/** Rebuilds a profile from stored JSON, falling back to defaults per field. */
export const parseProfile = (raw: unknown): PlayerProfile => {
  const profile = defaultProfile();
  if (!isRecord(raw)) return profile;

  if (isThemeId(raw.themeId)) profile.themeId = raw.themeId;

  if (Array.isArray(raw.unlockedFairies)) {
    const unlocked = raw.unlockedFairies.map(migrateFairyId).filter(isFairyId);
    profile.unlockedFairies = [...new Set([DEFAULT_FAIRY, ...unlocked])];
  }
  const equipped = migrateFairyId(raw.equippedFairy);
  if (isFairyId(equipped) && profile.unlockedFairies.includes(equipped)) {
    profile.equippedFairy = equipped;
  }
  if (Array.isArray(raw.themesTried)) {
    profile.themesTried = [...new Set(raw.themesTried.filter(isThemeId))];
  }

  const inventory = raw.inventory;
  if (isRecord(inventory)) {
    for (const id of ITEM_IDS) profile.inventory[id] = toCount(inventory[id]);
  }

  const records = raw.records;
  if (isRecord(records)) {
    profile.records.endlessBest = toCount(records.endlessBest);
    profile.records.stagesCleared = toCount(records.stagesCleared);
    const daily = records.dailyBest;
    if (isRecord(daily) && typeof daily.dateKey === 'string') {
      profile.records.dailyBest = {
        dateKey: daily.dateKey,
        score: toCount(daily.score),
      };
    }
  }
  return profile;
};

/** Mission metrics that come straight from the profile instead of counters. */
export const profileMetrics = (profile: PlayerProfile): MissionCounters => ({
  fairiesBefriended: Math.max(0, profile.unlockedFairies.length - 1),
  themesTried: profile.themesTried.length,
});

export type ScopeProgress = {
  counters: MissionCounters;
  claimed: ReadonlySet<string>;
};

export const buildMissionScopes = (
  profile: PlayerProfile,
  progress: Record<MissionScope, ScopeProgress>,
  now: Date
): Record<MissionScope, MissionScopeView> => {
  const derived = profileMetrics(profile);
  const view = (scope: MissionScope): MissionScopeView => {
    const { counters, claimed } = progress[scope];
    // Collection metrics are lifetime facts, so they only feed achievements.
    const merged: MissionCounters =
      scope === 'achievements' ? { ...counters, ...derived } : counters;
    const reset = nextReset(scope, now);
    return {
      scope,
      periodKey: periodKey(scope, now),
      resetsAt: reset ? reset.toISOString() : null,
      missions: MISSIONS.filter((m) => m.scope === scope).map((m) =>
        buildMissionView(m, merged, claimed)
      ),
    };
  };
  return {
    achievements: view('achievements'),
    daily: view('daily'),
    weekly: view('weekly'),
    monthly: view('monthly'),
  };
};

export const buildDailyInfo = (now: Date): DailyInfo => {
  const reset = nextReset('daily', now);
  return {
    dateKey: dayKey(now),
    puzzleNumber: dailyPuzzleNumber(now),
    resetsAt: (reset ?? now).toISOString(),
  };
};

const emptyProgress = (): ScopeProgress => ({ counters: {}, claimed: new Set() });

/** Snapshot for a visitor who isn't logged in (or when the server is unreachable). */
export const buildGuestSnapshot = (now: Date): PlayerSnapshot => {
  const profile = defaultProfile();
  return {
    username: null,
    isGuest: true,
    profile,
    missions: buildMissionScopes(
      profile,
      {
        achievements: emptyProgress(),
        daily: emptyProgress(),
        weekly: emptyProgress(),
        monthly: emptyProgress(),
      },
      now
    ),
    daily: buildDailyInfo(now),
  };
};

export const claimableCount = (scope: MissionScopeView): number =>
  scope.missions.filter((m) => m.status === 'claimable').length;
