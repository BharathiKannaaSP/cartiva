import { Inject, Injectable, Logger } from '@nestjs/common';

import { CacheService as BaseCacheService } from '@cartiva/redis';

import { AppConfig } from '../config/config.module.js';

import { RedisService } from './redis.service.js';

@Injectable()
export class CacheService extends BaseCacheService {
  constructor(
    @Inject(RedisService)
    redisService: RedisService,

    @Inject(AppConfig)
    config: AppConfig,
  ) {
    const logger = new Logger(CacheService.name);

    super({
      getClient: () => redisService.getClient(),

      commandTimeoutMs: config.env.REDIS_COMMAND_TIMEOUT_MS,

      onError: (error) => {
        const message = error instanceof Error ? error.message : String(error);

        logger.warn(`Cache operation failed: ${message}`);
      },
    });
  }
}
