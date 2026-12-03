import { DAILY_EPOCH, type MissionScope } from './game';

// All resets happen at 00:00 UTC so every Redditor shares the same day.

const pad = (value: number) => String(value).padStart(2, '0');

export const dayKey = (now: Date): string =>
  `${now.getUTCFullYear()}-${pad(now.getUTCMonth() + 1)}-${pad(now.getUTCDate())}`;

export const monthKey = (now: Date): string =>
  `${now.getUTCFullYear()}-${pad(now.getUTCMonth() + 1)}`;

/** ISO-8601 week key, e.g. 2026-W49. Weeks start on Monday. */
export const weekKey = (now: Date): string => {
  const date = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  );
  const weekday = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - weekday);
  const yearStart = Date.UTC(date.getUTCFullYear(), 0, 1);
  const week = Math.ceil(((date.getTime() - yearStart) / 86_400_000 + 1) / 7);
  return `${date.getUTCFullYear()}-W${pad(week)}`;
};

export const periodKey = (scope: MissionScope, now: Date): string => {
  switch (scope) {
    case 'achievements':
      return 'lifetime';
    case 'daily':
      return dayKey(now);
    case 'weekly':
      return weekKey(now);
    case 'monthly':
      return monthKey(now);
  }
};

/** When the current period ends, or null for lifetime achievements. */
export const nextReset = (scope: MissionScope, now: Date): Date | null => {
  const y = now.getUTCFullYear();
  const m = now.getUTCMonth();
  const d = now.getUTCDate();
  switch (scope) {
    case 'achievements':
      return null;
    case 'daily':
      return new Date(Date.UTC(y, m, d + 1));
    case 'weekly': {
      const weekday = now.getUTCDay() || 7;
      return new Date(Date.UTC(y, m, d + 8 - weekday));
    }
    case 'monthly':
      return new Date(Date.UTC(y, m + 1, 1));
  }
};

/** Sequential number of the shared daily puzzle, starting at #1. */
export const dailyPuzzleNumber = (now: Date): number => {
  const [y = 2026, m = 1, d = 1] = DAILY_EPOCH.split('-').map(Number);
  const epoch = Date.UTC(y, m - 1, d);
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return Math.max(1, Math.floor((today - epoch) / 86_400_000) + 1);
};

/** "12h 7m", "3d 4h" or "5m" until the given time. */
export const formatTimeLeft = (until: Date, now: Date): string => {
  const minutes = Math.max(0, Math.floor((until.getTime() - now.getTime()) / 60_000));
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  const mins = minutes % 60;
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${mins}m`;
  return `${mins}m`;
};
