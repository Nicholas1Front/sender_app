import { redis } from "./redis.js";

const DEFAULT_TTL_SECONDS = 300;

export const cache = {
  async get<T>(key: string): Promise<T | null> {
    const value = await redis.get(key);

    if (!value) {
      return null;
    }

    try {
      return JSON.parse(value) as T;
    } catch {
      await redis.del(key);
      return null;
    }
  },

  async set<T>(
    key: string,
    value: T,
    ttlSeconds = DEFAULT_TTL_SECONDS,
  ): Promise<void> {
    await redis.set(key, JSON.stringify(value), {
      EX: ttlSeconds,
    });
  },

  async getOrSet<T>(
    key: string,
    callback: () => Promise<T>,
    ttlSeconds = DEFAULT_TTL_SECONDS,
  ): Promise<T> {
    const cachedValue = await this.get<T>(key);

    if (cachedValue !== null) {
      return cachedValue;
    }

    const value = await callback();
    await this.set(key, value, ttlSeconds);

    return value;
  },

  async invalidate(...keys: string[]): Promise<void> {
    if (keys.length > 0) {
      await redis.del(keys);
    }
  },
};
