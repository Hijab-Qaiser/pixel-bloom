import type { Change, KvStore } from '../../src/server/core/store';

export type MemoryStore = KvStore & {
  /** Raw values, for assertions. */
  readonly strings: Map<string, string>;
  readonly hashes: Map<string, Map<string, string>>;
};

/** In-memory KvStore with the same contract as the Redis one. */
export const createMemoryStore = (): MemoryStore => {
  const strings = new Map<string, string>();
  const hashes = new Map<string, Map<string, string>>();
  const hash = (key: string) => {
    const existing = hashes.get(key);
    if (existing) return existing;
    const created = new Map<string, string>();
    hashes.set(key, created);
    return created;
  };
  return {
    strings,
    hashes,
    get: async (key) => strings.get(key),
    set: async (key, value) => {
      strings.set(key, value);
    },
    del: async (key) => {
      strings.delete(key);
      hashes.delete(key);
    },
    hSetNX: async (key, field, value) => {
      const fields = hash(key);
      if (fields.has(field)) return false;
      fields.set(field, value);
      return true;
    },
    hSet: async (key, field, value) => {
      hash(key).set(field, value);
    },
    hGet: async (key, field) => hashes.get(key)?.get(field),
    hDel: async (key, field) => {
      hashes.get(key)?.delete(field);
    },
    expire: async () => {},
    update: async <T>(key: string, change: (raw: string | undefined) => Change<T>): Promise<T> => {
      const outcome = change(strings.get(key));
      if (outcome.next === null) strings.delete(key);
      else strings.set(key, outcome.next);
      return outcome.result;
    },
  };
};
