import { randomUUID } from 'node:crypto';
import { setTimeout as sleep } from 'node:timers/promises';

import type { CacheEntry, CacheOptions, CacheResult } from './cache.types.js';

import type { RedisClient } from './redis.client.js';

const RELEASE_LOCK_SCRIPT = `
  if redis.call("GET", KEYS[1]) == ARGV[1] then
    return redis.call("DEL", KEYS[1])
  end

  return 0
`;

export class CacheService {
  private readonly inFlight = new Map<string, Promise<unknown>>();

  private readonly lockTtlMs: number;
  private readonly lockWaitTimeoutMs: number;
  private readonly lockRetryIntervalMs: number;
  private readonly ttlJitterRatio: number;

  constructor(private readonly options: CacheOptions) {
    this.lockTtlMs = options.lockTtlMs ?? 20000;
    this.lockWaitTimeoutMs = options.lockWaitTimeoutMs ?? 2000;
    this.lockRetryIntervalMs = options.lockRetryIntervalMs ?? 100;
    this.ttlJitterRatio = options.ttlJitterRatio ?? 0.1;
  }

  get isAvailable(): boolean {
    return this.options.getClient()?.isReady ?? false;
  }

  // Read cache

  async get<T>(key: string): Promise<CacheResult<T>> {
    const raw = await this.execute((client) => client.get(key));

    if (raw === null || raw === undefined) {
      return { hit: false };
    }

    try {
      const entry = JSON.parse(raw) as CacheEntry<T>;

      if (typeof entry !== 'object' || entry === null || !Object.hasOwn(entry, 'value')) {
        throw new Error('Invalid cache entry');
      }

      return {
        hit: true,
        value: entry.value,
      };
    } catch (error: unknown) {
      this.options.onError?.(error);

      await this.delete(key);

      return { hit: false };
    }
  }

  // Write cache

  async set<T>(key: string, value: T, ttlSeconds: number): Promise<boolean> {
    try {
      if (value === undefined) {
        return false;
      }

      if (!Number.isSafeInteger(ttlSeconds) || ttlSeconds <= 0) {
        throw new Error('Cache TTL must be a positive integer');
      }

      const entry: CacheEntry<T> = { value };

      const serialized = JSON.stringify(entry);

      const result = await this.execute((client) =>
        client.set(key, serialized, {
          expiration: {
            type: 'EX',
            value: ttlSeconds,
          },
        }),
      );

      return result === 'OK';
    } catch (error: unknown) {
      this.options.onError?.(error);

      return false;
    }
  }

  // Delete cache

  async delete(key: string): Promise<boolean> {
    const result = await this.execute((client) => client.del(key));

    return result !== undefined;
  }

  async deleteByPrefix(prefix: string): Promise<number> {
    const deleted = await this.execute(async (client) => {
      let total = 0;

      for await (const keys of client.scanIterator({
        MATCH: `${prefix}:*`,
        COUNT: 100,
      })) {
        if (keys.length > 0) {
          total += await client.unlink(keys);
        }
      }

      return total;
    });

    return deleted ?? 0;
  }

  // Cache-aside with local single-flight

  async getOrSet<T>(
    key: string,
    loader: () => Promise<T>,
    ttlSeconds: number | ((value: T) => number),
  ): Promise<T> {
    const cached = await this.get<T>(key);

    if (cached.hit) {
      return cached.value;
    }

    const existing = this.inFlight.get(key);

    if (existing) {
      return existing as Promise<T>;
    }

    const pending = this.loadWithLock(key, loader, ttlSeconds);

    this.inFlight.set(key, pending);

    try {
      return await pending;
    } finally {
      this.inFlight.delete(key);
    }
  }

  // Distributed cache loading

  private async loadWithLock<T>(
    key: string,
    loader: () => Promise<T>,
    ttlSeconds: number | ((value: T) => number),
  ): Promise<T> {
    if (!this.isAvailable) {
      return loader();
    }

    const lockKey = `${key}:lock`;
    const token = randomUUID();

    const deadline = Date.now() + this.lockWaitTimeoutMs;

    while (true) {
      // Another instance may have populated the cache.

      const cached = await this.get<T>(key);

      if (cached.hit) {
        return cached.value;
      }

      if (!this.isAvailable) {
        return loader();
      }

      const acquired = await this.acquireLock(lockKey, token);

      if (acquired === undefined) {
        // Redis command failed or timed out.

        return loader();
      }

      if (acquired) {
        try {
          // Double-check after acquiring the lock.

          const cachedAfterLock = await this.get<T>(key);

          if (cachedAfterLock.hit) {
            return cachedAfterLock.value;
          }

          const value = await loader();

          const ttl = typeof ttlSeconds === 'function' ? ttlSeconds(value) : ttlSeconds;

          await this.storeWithLock(key, lockKey, token, value, this.applyTtlJitter(ttl));

          return value;
        } finally {
          await this.releaseLock(lockKey, token);
        }
      }

      const remaining = deadline - Date.now();

      if (remaining <= 0) {
        // Bounded waiting: prioritize API availability.
        // Do not overwrite the active lock owner's cache.

        return loader();
      }

      const retryJitter = Math.floor(Math.random() * 50);

      await sleep(Math.min(this.lockRetryIntervalMs + retryJitter, remaining));
    }
  }

  // Distributed lock acquisition

  private async acquireLock(key: string, token: string): Promise<boolean | undefined> {
    const result = await this.execute((client) =>
      client.set(key, token, {
        condition: 'NX',
        expiration: {
          type: 'PX',
          value: this.lockTtlMs,
        },
      }),
    );

    if (result === undefined) {
      return undefined;
    }

    return result === 'OK';
  }

  // Release only the lock owned by this request

  private async releaseLock(key: string, token: string): Promise<void> {
    await this.execute((client) =>
      client.eval(RELEASE_LOCK_SCRIPT, {
        keys: [key],
        arguments: [token],
      }),
    );
  }

  // Cache data only while the lock is still owned

  private async storeWithLock<T>(
    key: string,
    lockKey: string,
    token: string,
    value: T,
    ttlSeconds: number,
  ): Promise<boolean> {
    try {
      if (value === undefined || !Number.isSafeInteger(ttlSeconds) || ttlSeconds <= 0) {
        return false;
      }

      const serialized = JSON.stringify({ value });

      const script = `
        if redis.call("GET", KEYS[1]) == ARGV[1] then
          redis.call(
            "SET",
            KEYS[2],
            ARGV[2],
            "EX",
            ARGV[3]
          )
          return 1
        end

        return 0
      `;

      const result = await this.execute((client) =>
        client.eval(script, {
          keys: [lockKey, key],
          arguments: [token, serialized, String(ttlSeconds)],
        }),
      );

      return result === 1;
    } catch (error: unknown) {
      this.options.onError?.(error);

      return false;
    }
  }

  // Randomize TTL to prevent synchronized expiration

  private applyTtlJitter(ttlSeconds: number): number {
    if (!Number.isSafeInteger(ttlSeconds) || ttlSeconds <= 0) {
      return ttlSeconds;
    }

    const ratio = Math.max(0, Math.min(this.ttlJitterRatio, 1));

    const jitter = Math.floor(Math.random() * ttlSeconds * ratio);

    return Math.max(1, ttlSeconds - jitter);
  }

  // Cache generation management

  async getGeneration(key: string): Promise<string | null> {
    const generation = await this.execute(async (client) => {
      const existing = await client.get(key);

      if (existing) {
        return existing;
      }

      await client.set(key, randomUUID(), {
        condition: 'NX',
      });

      return client.get(key);
    });

    return generation ?? null;
  }

  async rotateGeneration(key: string): Promise<boolean> {
    const result = await this.execute((client) => client.set(key, randomUUID()));

    return result === 'OK';
  }

  // Redis command execution

  private async execute<T>(operation: (client: RedisClient) => Promise<T>): Promise<T | undefined> {
    const client = this.options.getClient();

    if (!client?.isReady) {
      return undefined;
    }

    let timer: ReturnType<typeof setTimeout> | undefined;

    try {
      const timeout = new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          reject(new Error('Redis command timed out'));
        }, this.options.commandTimeoutMs);
      });

      return await Promise.race([operation(client), timeout]);
    } catch (error: unknown) {
      this.options.onError?.(error);

      return undefined;
    } finally {
      if (timer !== undefined) {
        clearTimeout(timer);
      }
    }
  }
}
