import {
  Inject,
  Injectable,
  Logger,
  type OnModuleDestroy,
  type OnModuleInit,
} from '@nestjs/common';

import { createRedisClient, type RedisClient } from '@cartiva/redis';

import { AppConfig } from '../config/config.module.js';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);

  private client: RedisClient | null = null;

  constructor(@Inject(AppConfig) private readonly config: AppConfig) {}

  onModuleInit(): void {
    const { env } = this.config;

    if (!env.CACHE_ENABLED) {
      this.logger.log('Redis caching is disabled');
      return;
    }

    this.client = createRedisClient({
      url: env.REDIS_URL,
      connectTimeoutMs: env.REDIS_CONNECT_TIMEOUT_MS,
      onError: (error) => {
        this.logger.warn(`Redis error: ${error.message}`);
      },
    });

    this.registerEvents(this.client);

    void this.client.connect().catch((error: unknown) => {
      this.logger.warn(`Redis connection failed: ${String(error)}`);
    });
  }

  onModuleDestroy(): void {
    const client = this.client;

    this.client = null;

    if (!client?.isOpen) {
      return;
    }

    try {
      client.destroy();

      this.logger.log('Redis connection closed');
    } catch (error: unknown) {
      this.logger.warn(`Redis shutdown failed: ${String(error)}`);
    }
  }

  get isReady(): boolean {
    return this.client?.isReady ?? false;
  }

  getClient(): RedisClient | null {
    return this.client?.isReady ? this.client : null;
  }

  private registerEvents(client: RedisClient): void {
    client.on('connect', () => {
      this.logger.log('Redis connection established');
    });

    client.on('ready', () => {
      this.logger.log('Redis is ready to accept commands');
    });

    client.on('reconnecting', () => {
      this.logger.warn('Reconnecting to Redis');
    });

    client.on('end', () => {
      this.logger.log('Redis connection ended');
    });
  }
}
