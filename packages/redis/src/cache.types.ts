import type { RedisClient } from './redis.client.js';

export interface CacheOptions {
  getClient: () => RedisClient | null;
  commandTimeoutMs: number;

  lockTtlMs?: number;
  lockWaitTimeoutMs?: number;
  lockRetryIntervalMs?: number;

  ttlJitterRatio?: number;

  onError?: (error: unknown) => void;
}

export type CacheResult<T> =
  | {
      hit: true;
      value: T;
    }
  | {
      hit: false;
    };

export interface CacheEntry<T> {
  value: T;
}
