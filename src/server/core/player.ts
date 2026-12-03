import { parseProfile, type PlayerProfile } from '../../shared/player';
import { readJson, type KvStore } from './store';

export const profileKey = (userId: string) => `pb:player:${userId}:profile`;

export const loadProfile = async (store: KvStore, userId: string): Promise<PlayerProfile> =>
  parseProfile(readJson(await store.get(profileKey(userId))));

/** A rule the player broke (not enough shards, no hearts…). Shown to them as-is. */
export class ProfileRuleError extends Error {}

/**
 * Read-modify-write on the profile inside a transaction so two quick taps
 * (e.g. befriending a fairy twice) can't double-spend. `mutate` may run more
 * than once (retries) and may throw ProfileRuleError to reject the change.
 */
export const updateProfile = (
  store: KvStore,
  userId: string,
  mutate: (profile: PlayerProfile) => void
): Promise<PlayerProfile> =>
  store.update(profileKey(userId), (raw) => {
    const profile = parseProfile(readJson(raw));
    mutate(profile);
    return { next: JSON.stringify(profile), result: profile };
  });
