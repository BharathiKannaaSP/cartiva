import { Module } from '@nestjs/common';
import { HealthController } from './health.controller.js';
import { ConfigModule } from './config/config.module.js';
import { DatabaseModule } from './database/database.module.js';
import { CountryModule } from './countries/country.module.js';

@Module({
  imports: [ConfigModule, DatabaseModule, CountryModule],
  controllers: [HealthController],
})
export class AppModule {}
