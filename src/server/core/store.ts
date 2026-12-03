// The few storage operations the game needs. Production uses Devvit Redis
// (see redisStore.ts); tests use an in-memory version of the same contract.

/** Result of a read-modify-write: the new value (null deletes) and what to return. */
export type Change<T> = { next: string | null; result: T; ttlSeconds?: number };

export type KvStore = {
  get(key: string): Promise<string | undefined>;
  set(key: string, value: string, ttlSeconds?: number): Promise<void>;
  del(key: string): Promise<void>;
  /** Sets a hash field only if it is new. Resolves true when it was set. */
  hSetNX(key: string, field: string, value: string): Promise<boolean>;
  hSet(key: string, field: string, value: string): Promise<void>;
  hGet(key: string, field: string): Promise<string | undefined>;
  hDel(key: string, field: string): Promise<void>;
  expire(key: string, seconds: number): Promise<void>;
  /**
   * Atomic read-modify-write of one key (optimistic WATCH/MULTI with retries).
   * `change` may run more than once and may throw to abort without writing.
   */
  update<T>(key: string, change: (raw: string | undefined) => Change<T>): Promise<T>;
};

export const readJson = (raw: string | undefined): unknown => {
  if (!raw) return undefined;
  try {
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
};
