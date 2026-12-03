import { redis } from '@devvit/web/server';
import { parseProfile, type PlayerProfile } from '../../shared/player';

const profileKey = (userId: string) => `pb:player:${userId}:profile`;

const readJson = (raw: string | undefined): unknown => {
  if (!raw) return undefined;
  try {
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
};

export const loadProfile = async (userId: string): Promise<PlayerProfile> =>
  parseProfile(readJson(await redis.get(profileKey(userId))));

export class ProfileRuleError extends Error {}

/**
 * Read-modify-write on the profile inside a WATCH/MULTI transaction so two
 * quick taps (e.g. befriending a fairy twice) can't double-spend shards.
 * `mutate` may throw ProfileRuleError to reject the change.
 */
export const updateProfile = async (
  userId: string,
  mutate: (profile: PlayerProfile) => void
): Promise<PlayerProfile> => {
  const key = profileKey(userId);
  let lastError: unknown;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const tx = await redis.watch(key);
    const profile = parseProfile(readJson(await redis.get(key)));
    try {
      mutate(profile);
    } catch (error) {
      await tx.unwatch();
      throw error;
    }
    try {
      await tx.multi();
      await tx.set(key, JSON.stringify(profile));
      const result = await tx.exec();
      if (result !== null) return profile;
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError instanceof Error
    ? lastError
    : new Error('Profile is busy, please try again');
};
