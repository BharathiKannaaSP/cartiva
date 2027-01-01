import { createClient } from 'redis';

import type { RedisConnectionOptions } from './redis.types.js';

export function createRedisClient({
  url,
  connectTimeoutMs = 3000,
  onError,
}: RedisConnectionOptions) {
  const client = createClient({
    url,
    disableOfflineQueue: true,
    socket: {
      connectTimeout: connectTimeoutMs,
      reconnectStrategy: (retries) => {
        const delay = Math.min(100 * 2 ** Math.min(retries, 5), 3000);

        const jitter = Math.floor(Math.random() * 100);

        return delay + jitter;
      },
    },
  });

  client.on('error', onError);

  return client;
}

export type RedisClient = ReturnType<typeof createRedisClient>;
