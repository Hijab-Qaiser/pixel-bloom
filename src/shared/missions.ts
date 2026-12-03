import type { ItemId, MissionScope } from './game';

/**
 * Everything a mission can measure. Progress only moves when the server
 * records a real event for the player; nothing is simulated.
 */
export const MISSION_METRICS = [
  'loginDays',
  'fairiesBefriended',
  'themesTried',
  'gamesPlayed',
  'dailyChallengesCompleted',
  'linesCleared',
  'stagesCleared',
  'endlessBestScore',
] as const;
export type MissionMetric = (typeof MISSION_METRICS)[number];

/**
 * Metrics that are already wired to real events. The rest wait for the
 * puzzle mechanics and are shown to players as "unlocks with gameplay".
 */
export const LIVE_METRICS: Record<MissionMetric, boolean> = {
  loginDays: true,
  fairiesBefriended: true,
  themesTried: true,
  gamesPlayed: false,
  dailyChallengesCompleted: false,
  linesCleared: false,
  stagesCleared: false,
  endlessBestScore: false,
};

/** Metrics that keep the highest value seen rather than a running total. */
export const MAX_METRICS: ReadonlySet<MissionMetric> = new Set([
  'endlessBestScore',
]);

export type MissionReward = { item: ItemId; amount: number };

export type MissionDefinition = {
  id: string;
  scope: MissionScope;
  label: string;
  metric: MissionMetric;
  target: number;
  rewards: readonly MissionReward[];
};

export const MISSIONS: readonly MissionDefinition[] = [
  // ---------- Achievements (never reset) ----------
  {
    id: 'ach-first-bloom',
    scope: 'achievements',
    label: 'First bloom: visit the garden',
    metric: 'loginDays',
    target: 1,
    rewards: [{ item: 'fairyShard', amount: 5 }],
  },
  {
    id: 'ach-regular',
    scope: 'achievements',
    label: 'Visit on 7 different days',
    metric: 'loginDays',
    target: 7,
    rewards: [{ item: 'fairyShard', amount: 10 }],
  },
  {
    id: 'ach-new-friend',
    scope: 'achievements',
    label: 'Befriend a new fairy',
    metric: 'fairiesBefriended',
    target: 1,
    rewards: [{ item: 'staminaFive', amount: 1 }],
  },
  {
    id: 'ach-full-garden',
    scope: 'achievements',
    label: 'Befriend every fairy',
    metric: 'fairiesBefriended',
    target: 3,
    rewards: [
      { item: 'scoreBoost', amount: 3 },
      { item: 'lineBomb', amount: 3 },
    ],
  },
  {
    id: 'ach-new-look',
    scope: 'achievements',
    label: 'Try a new theme',
    metric: 'themesTried',
    target: 1,
    rewards: [{ item: 'swap', amount: 2 }],
  },
  {
    id: 'ach-games-100',
    scope: 'achievements',
    label: 'Play 100 games',
    metric: 'gamesPlayed',
    target: 100,
    rewards: [{ item: 'fairyShard', amount: 20 }],
  },
  {
    id: 'ach-endless-100k',
    scope: 'achievements',
    label: 'Score 100,000 in Endless',
    metric: 'endlessBestScore',
    target: 100_000,
    rewards: [{ item: 'fairyShard', amount: 15 }],
  },
  {
    id: 'ach-all-stages',
    scope: 'achievements',
    label: 'Clear 12 stages',
    metric: 'stagesCleared',
    target: 12,
    rewards: [{ item: 'fairyShard', amount: 20 }],
  },

  // ---------- Daily ----------
  {
    id: 'daily-login',
    scope: 'daily',
    label: 'Log in',
    metric: 'loginDays',
    target: 1,
    rewards: [{ item: 'bomb', amount: 1 }],
  },
  {
    id: 'daily-play-1',
    scope: 'daily',
    label: 'Play 1 game',
    metric: 'gamesPlayed',
    target: 1,
    rewards: [{ item: 'swap', amount: 1 }],
  },
  {
    id: 'daily-play-3',
    scope: 'daily',
    label: 'Play 3 games',
    metric: 'gamesPlayed',
    target: 3,
    rewards: [
      { item: 'undo', amount: 2 },
      { item: 'staminaOne', amount: 1 },
    ],
  },
  {
    id: 'daily-challenge',
    scope: 'daily',
    label: 'Finish the Daily Challenge',
    metric: 'dailyChallengesCompleted',
    target: 1,
    rewards: [{ item: 'lineBomb', amount: 1 }],
  },
  {
    id: 'daily-play-10',
    scope: 'daily',
    label: 'Play 10 games',
    metric: 'gamesPlayed',
    target: 10,
    rewards: [{ item: 'fairyShard', amount: 5 }],
  },

  // ---------- Weekly ----------
  {
    id: 'weekly-login-5',
    scope: 'weekly',
    label: 'Log in on 5 days',
    metric: 'loginDays',
    target: 5,
    rewards: [{ item: 'fairyShard', amount: 5 }],
  },
  {
    id: 'weekly-play-20',
    scope: 'weekly',
    label: 'Play 20 games',
    metric: 'gamesPlayed',
    target: 20,
    rewards: [{ item: 'scoreBoost', amount: 1 }],
  },
  {
    id: 'weekly-daily-3',
    scope: 'weekly',
    label: 'Finish 3 Daily Challenges',
    metric: 'dailyChallengesCompleted',
    target: 3,
    rewards: [{ item: 'fairyShard', amount: 5 }],
  },
  {
    id: 'weekly-lines-100',
    scope: 'weekly',
    label: 'Clear 100 lines',
    metric: 'linesCleared',
    target: 100,
    rewards: [{ item: 'bomb', amount: 2 }],
  },

  // ---------- Monthly ----------
  {
    id: 'monthly-login-15',
    scope: 'monthly',
    label: 'Log in on 15 days',
    metric: 'loginDays',
    target: 15,
    rewards: [{ item: 'fairyShard', amount: 15 }],
  },
  {
    id: 'monthly-stages-10',
    scope: 'monthly',
    label: 'Clear 10 stages',
    metric: 'stagesCleared',
    target: 10,
    rewards: [{ item: 'staminaFive', amount: 1 }],
  },
  {
    id: 'monthly-endless-50k',
    scope: 'monthly',
    label: 'Score 50,000 in Endless',
    metric: 'endlessBestScore',
    target: 50_000,
    rewards: [{ item: 'scoreBoost', amount: 2 }],
  },
];

export const findMission = (id: string): MissionDefinition | undefined =>
  MISSIONS.find((mission) => mission.id === id);

export type MissionStatus = 'inProgress' | 'claimable' | 'claimed';

export type MissionView = {
  id: string;
  label: string;
  target: number;
  progress: number;
  rewards: readonly MissionReward[];
  status: MissionStatus;
  /** "pending" missions only start counting once gameplay ships. */
  tracking: 'live' | 'pending';
};

export type MissionScopeView = {
  scope: MissionScope;
  periodKey: string;
  /** ISO time of the next reset; null for achievements. */
  resetsAt: string | null;
  missions: MissionView[];
};

export type MissionCounters = Partial<Record<MissionMetric, number>>;

export const buildMissionView = (
  mission: MissionDefinition,
  counters: MissionCounters,
  claimed: ReadonlySet<string>
): MissionView => {
  const progress = Math.min(counters[mission.metric] ?? 0, mission.target);
  const status: MissionStatus = claimed.has(mission.id)
    ? 'claimed'
    : progress >= mission.target
      ? 'claimable'
      : 'inProgress';
  return {
    id: mission.id,
    label: mission.label,
    target: mission.target,
    progress,
    rewards: mission.rewards,
    status,
    tracking: LIVE_METRICS[mission.metric] ? 'live' : 'pending',
  };
};
