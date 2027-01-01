import { Module } from '@nestjs/common';

import { DatabaseModule } from '../database/database.module.js';
import { CountryController } from './country.controller.js';
import { CountryService } from './country.service.js';
import { ConfigModule } from '../config/config.module.js';
import { RedisModule } from '../redis/redis.module.js';

@Module({
  imports: [ConfigModule, DatabaseModule, RedisModule],
  controllers: [CountryController],
  providers: [CountryService],
  exports: [CountryService],
})
export class CountryModule {}
