import { redis } from '@devvit/web/server';
import { MISSION_SCOPES, type MissionScope } from '../../shared/game';
import {
  MAX_METRICS,
  MISSION_METRICS,
  type MissionMetric,
  type MissionCounters,
} from '../../shared/missions';
import type { ScopeProgress } from '../../shared/player';
import { dayKey, periodKey } from '../../shared/time';

// Each mission period (a day, ISO week, month, or "lifetime") keeps:
//   counters – hash of metric -> value
//   claimed  – hash of missionId -> claim time (HSETNX makes claims atomic)
//   days     – hash of YYYY-MM-DD seen, so log-in days count once each

const DAY_SECONDS = 86_400;
const TTL_SECONDS: Record<MissionScope, number | null> = {
  achievements: null,
  daily: 3 * DAY_SECONDS,
  weekly: 16 * DAY_SECONDS,
  monthly: 40 * DAY_SECONDS,
};

const baseKey = (userId: string, scope: MissionScope, now: Date) =>
  `pb:player:${userId}:missions:${scope}:${periodKey(scope, now)}`;

const keysFor = (userId: string, scope: MissionScope, now: Date) => {
  const base = baseKey(userId, scope, now);
  return {
    counters: `${base}:counters`,
    claimed: `${base}:claimed`,
    days: `${base}:days`,
  };
};

const touch = async (scope: MissionScope, keys: string[]) => {
  const ttl = TTL_SECONDS[scope];
  if (ttl === null) return;
  await Promise.all(keys.map((key) => redis.expire(key, ttl)));
};

const isMetric = (value: string): value is MissionMetric =>
  MISSION_METRICS.some((metric) => metric === value);

const toCounters = (hash: Record<string, string>): MissionCounters => {
  const counters: MissionCounters = {};
  for (const [field, value] of Object.entries(hash)) {
    const parsed = Number(value);
    if (isMetric(field) && Number.isFinite(parsed)) counters[field] = parsed;
  }
  return counters;
};

export const loadMissionProgress = async (
  userId: string,
  now: Date
): Promise<Record<MissionScope, ScopeProgress>> => {
  const entries = await Promise.all(
    MISSION_SCOPES.map(async (scope) => {
      const keys = keysFor(userId, scope, now);
      const [counters, claimed] = await Promise.all([
        redis.hGetAll(keys.counters),
        redis.hKeys(keys.claimed),
      ]);
      const progress: ScopeProgress = {
        counters: toCounters(counters),
        claimed: new Set(claimed),
      };
      return progress;
    })
  );
  const [achievements, daily, weekly, monthly] = entries;
  const empty: ScopeProgress = { counters: {}, claimed: new Set() };
  return {
    achievements: achievements ?? empty,
    daily: daily ?? empty,
    weekly: weekly ?? empty,
    monthly: monthly ?? empty,
  };
};

/** Counts today as a log-in day in every period (once per UTC day). */
export const recordLogin = async (userId: string, now: Date) => {
  const today = dayKey(now);
  await Promise.all(
    MISSION_SCOPES.map(async (scope) => {
      const keys = keysFor(userId, scope, now);
      const isNewDay = await redis.hSetNX(keys.days, today, '1');
      if (isNewDay === 1) await redis.hIncrBy(keys.counters, 'loginDays', 1);
      await touch(scope, [keys.days, keys.counters]);
    })
  );
};

/**
 * Entry point for gameplay events (games played, lines cleared, scores…).
 * Ready for the puzzle phase: call it from server-validated game results only.
 */
export const recordMissionEvent = async (
  userId: string,
  metric: MissionMetric,
  value: number,
  now: Date
) => {
  if (!Number.isFinite(value) || value <= 0) return;
  await Promise.all(
    MISSION_SCOPES.map(async (scope) => {
      const keys = keysFor(userId, scope, now);
      if (MAX_METRICS.has(metric)) {
        const current = Number((await redis.hGet(keys.counters, metric)) ?? 0);
        if (value > current) {
          await redis.hSet(keys.counters, { [metric]: String(Math.floor(value)) });
        }
      } else {
        await redis.hIncrBy(keys.counters, metric, Math.floor(value));
      }
      await touch(scope, [keys.counters]);
    })
  );
};

/** Marks a mission claimed. Returns false if it was already claimed. */
export const markClaimed = async (
  userId: string,
  scope: MissionScope,
  missionId: string,
  now: Date
): Promise<boolean> => {
  const keys = keysFor(userId, scope, now);
  const fresh = await redis.hSetNX(keys.claimed, missionId, now.toISOString());
  await touch(scope, [keys.claimed]);
  return fresh === 1;
};

/** Rolls back a claim if granting the reward failed. */
export const unmarkClaimed = async (
  userId: string,
  scope: MissionScope,
  missionId: string,
  now: Date
) => {
  await redis.hDel(keysFor(userId, scope, now).claimed, [missionId]);
};
