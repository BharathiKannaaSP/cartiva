import { Module } from '@nestjs/common';
import { HealthController } from './health.controller.js';
import { ConfigModule } from './config/config.module.js';
import { DatabaseModule } from './database/database.module.js';
import { CountryModule } from './countries/country.module.js';
import { RedisModule } from './redis/redis.module.js';
import { OutboxModule } from './outbox/outbox.module.js';
import { ConsumerModule } from './consumers/consumer.module.js';

@Module({
  imports: [ConfigModule, DatabaseModule, CountryModule, RedisModule, OutboxModule, ConsumerModule],
  controllers: [HealthController],
})
export class AppModule {}
