import { redis } from '@devvit/web/server';
import type { Change, KvStore } from './store';

const ATTEMPTS = 4;

const expiry = (ttlSeconds: number | undefined) =>
  ttlSeconds ? { expiration: new Date(Date.now() + ttlSeconds * 1000) } : undefined;

/** KvStore backed by Devvit Redis. */
export const redisStore: KvStore = {
  get: (key) => redis.get(key),
  set: async (key, value, ttlSeconds) => {
    await redis.set(key, value, expiry(ttlSeconds));
  },
  del: async (key) => {
    await redis.del(key);
  },
  hSetNX: async (key, field, value) => (await redis.hSetNX(key, field, value)) === 1,
  hSet: async (key, field, value) => {
    await redis.hSet(key, { [field]: value });
  },
  hGet: (key, field) => redis.hGet(key, field),
  hDel: async (key, field) => {
    await redis.hDel(key, [field]);
  },
  expire: async (key, seconds) => {
    await redis.expire(key, seconds);
  },
  update: async <T>(key: string, change: (raw: string | undefined) => Change<T>): Promise<T> => {
    let lastError: unknown;
    for (let attempt = 0; attempt < ATTEMPTS; attempt += 1) {
      const tx = await redis.watch(key);
      const raw = await redis.get(key);
      let outcome: Change<T>;
      try {
        outcome = change(raw);
      } catch (error) {
        await tx.unwatch();
        throw error;
      }
      try {
        await tx.multi();
        if (outcome.next === null) await tx.del(key);
        else await tx.set(key, outcome.next, expiry(outcome.ttlSeconds));
        const result = await tx.exec();
        // exec() resolves null when the watched key changed underneath us.
        if (result !== null) return outcome.result;
      } catch (error) {
        lastError = error;
      }
    }
    throw lastError instanceof Error ? lastError : new Error('The garden is busy, please try again');
  },
};
