import { Hono, type Context } from 'hono';
import { context, reddit } from '@devvit/web/server';
import type { ApiError, ApiSuccess } from '../../shared/api';
import { DEFAULT_THEME, FAIRIES, ITEMS, type MissionScope } from '../../shared/game';
import { findMission, type MissionReward } from '../../shared/missions';
import {
  buildDailyInfo,
  buildGuestSnapshot,
  buildMissionScopes,
  isFairyId,
  isMissionScope,
  isRecord,
  isThemeId,
  type PlayerProfile,
  type PlayerSnapshot,
} from '../../shared/player';
import {
  loadMissionProgress,
  markClaimed,
  recordLogin,
  unmarkClaimed,
} from '../core/missions';
import { loadProfile, ProfileRuleError, updateProfile } from '../core/player';

export const api = new Hono();

const fail = (c: Context, message: string, status: 400 | 401 | 409 | 500 = 400) =>
  c.json<ApiError>({ status: 'error', message }, status);

const ok = (c: Context, snapshot: PlayerSnapshot, message?: string) =>
  c.json<ApiSuccess>(
    message === undefined ? { status: 'ok', snapshot } : { status: 'ok', snapshot, message }
  );

const readBody = async (c: Context): Promise<Record<string, unknown>> => {
  try {
    const body: unknown = await c.req.json();
    return isRecord(body) ? body : {};
  } catch {
    return {};
  }
};

const buildSnapshot = async (
  userId: string,
  now: Date,
  knownProfile?: PlayerProfile
): Promise<PlayerSnapshot> => {
  const [profile, progress, username] = await Promise.all([
    knownProfile ?? loadProfile(userId),
    loadMissionProgress(userId, now),
    reddit.getCurrentUsername(),
  ]);
  return {
    username: username ?? null,
    isGuest: false,
    profile,
    missions: buildMissionScopes(profile, progress, now),
    daily: buildDailyInfo(now),
  };
};

const describeRewards = (rewards: readonly MissionReward[]) =>
  rewards.map((r) => `${ITEMS[r.item].name} ×${r.amount}`).join(', ');

const grantRewards = (profile: PlayerProfile, rewards: readonly MissionReward[]) => {
  for (const reward of rewards) profile.inventory[reward.item] += reward.amount;
};

/** Wraps a mutation route: requires a logged-in user and maps rule errors to 409. */
const withUser =
  (handler: (c: Context, userId: string, now: Date) => Promise<Response>) =>
  async (c: Context) => {
    const { userId } = context;
    if (!userId) return fail(c, 'Log in to Reddit to save your garden', 401);
    try {
      return await handler(c, userId, new Date());
    } catch (error) {
      if (error instanceof ProfileRuleError) return fail(c, error.message, 409);
      console.error('Pixel Bloom API error:', error);
      return fail(c, 'Something wilted — please try again', 500);
    }
  };

api.get('/player', async (c) => {
  const now = new Date();
  const { userId } = context;
  if (!userId) return ok(c, buildGuestSnapshot(now));
  try {
    await recordLogin(userId, now);
    return ok(c, await buildSnapshot(userId, now));
  } catch (error) {
    console.error('Pixel Bloom player load error:', error);
    return fail(c, 'Could not load your garden', 500);
  }
});

api.post(
  '/player/theme',
  withUser(async (c, userId, now) => {
    const { themeId } = await readBody(c);
    if (!isThemeId(themeId)) return fail(c, 'Unknown theme');
    const profile = await updateProfile(userId, (p) => {
      p.themeId = themeId;
      if (themeId !== DEFAULT_THEME && !p.themesTried.includes(themeId)) {
        p.themesTried.push(themeId);
      }
    });
    return ok(c, await buildSnapshot(userId, now, profile));
  })
);

api.post(
  '/fairies/equip',
  withUser(async (c, userId, now) => {
    const { fairyId } = await readBody(c);
    if (!isFairyId(fairyId)) return fail(c, 'Unknown fairy');
    const profile = await updateProfile(userId, (p) => {
      if (!p.unlockedFairies.includes(fairyId)) {
        throw new ProfileRuleError(`${FAIRIES[fairyId].name} hasn't joined you yet`);
      }
      p.equippedFairy = fairyId;
    });
    return ok(c, await buildSnapshot(userId, now, profile), `${FAIRIES[fairyId].name} is by your side!`);
  })
);

api.post(
  '/fairies/unlock',
  withUser(async (c, userId, now) => {
    const { fairyId } = await readBody(c);
    if (!isFairyId(fairyId)) return fail(c, 'Unknown fairy');
    const fairy = FAIRIES[fairyId];
    const profile = await updateProfile(userId, (p) => {
      if (p.unlockedFairies.includes(fairyId)) {
        throw new ProfileRuleError(`${fairy.name} is already your friend`);
      }
      if (p.inventory.fairyShard < fairy.cost) {
        throw new ProfileRuleError(
          `You need ${fairy.cost - p.inventory.fairyShard} more Fairy Shards`
        );
      }
      p.inventory.fairyShard -= fairy.cost;
      p.unlockedFairies.push(fairyId);
    });
    return ok(c, await buildSnapshot(userId, now, profile), `${fairy.name} joined your garden!`);
  })
);

/** Claims the given missions atomically, then grants their rewards in one write. */
const claimMissions = async (
  userId: string,
  scope: MissionScope,
  missionIds: readonly string[],
  now: Date
): Promise<{ profile: PlayerProfile; rewards: MissionReward[] }> => {
  const claimedIds: string[] = [];
  const rewards: MissionReward[] = [];
  for (const id of missionIds) {
    const mission = findMission(id);
    if (!mission) continue;
    if (await markClaimed(userId, scope, id, now)) {
      claimedIds.push(id);
      rewards.push(...mission.rewards);
    }
  }
  try {
    const profile = await updateProfile(userId, (p) => grantRewards(p, rewards));
    return { profile, rewards };
  } catch (error) {
    await Promise.all(claimedIds.map((id) => unmarkClaimed(userId, scope, id, now)));
    throw error;
  }
};

const claimableIn = async (userId: string, scope: MissionScope, now: Date) => {
  const snapshot = await buildSnapshot(userId, now);
  return snapshot.missions[scope].missions
    .filter((m) => m.status === 'claimable')
    .map((m) => m.id);
};

api.post(
  '/missions/claim',
  withUser(async (c, userId, now) => {
    const { missionId } = await readBody(c);
    const mission = typeof missionId === 'string' ? findMission(missionId) : undefined;
    if (!mission) return fail(c, 'Unknown mission');
    const claimable = await claimableIn(userId, mission.scope, now);
    if (!claimable.includes(mission.id)) return fail(c, 'That mission is not ready yet', 409);
    const { profile, rewards } = await claimMissions(userId, mission.scope, [mission.id], now);
    if (rewards.length === 0) return fail(c, 'Already claimed', 409);
    return ok(c, await buildSnapshot(userId, now, profile), `Claimed ${describeRewards(rewards)}`);
  })
);

api.post(
  '/missions/claim-all',
  withUser(async (c, userId, now) => {
    const { scope } = await readBody(c);
    if (!isMissionScope(scope)) return fail(c, 'Unknown mission list');
    const claimable = await claimableIn(userId, scope, now);
    if (claimable.length === 0) return fail(c, 'Nothing to claim yet', 409);
    const { profile, rewards } = await claimMissions(userId, scope, claimable, now);
    return ok(
      c,
      await buildSnapshot(userId, now, profile),
      rewards.length ? `Claimed ${describeRewards(rewards)}` : 'Nothing new to claim'
    );
  })
);
