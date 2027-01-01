import { Module } from '@nestjs/common';

import { ConfigModule } from '../config/config.module.js';
import { RedisService } from './redis.service.js';
import { CacheService } from './cache.service.js';

@Module({
  imports: [ConfigModule],
  providers: [RedisService, CacheService],
  exports: [RedisService, CacheService],
})
export class RedisModule {}
