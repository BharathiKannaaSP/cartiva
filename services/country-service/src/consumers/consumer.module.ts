import { Module } from '@nestjs/common';

import { ConfigModule } from '../config/config.module.js';
import { CountryModule } from '../countries/country.module.js';

import { CountryCacheConsumer } from './country-cache.consumer.js';

@Module({
  imports: [ConfigModule, CountryModule],

  providers: [CountryCacheConsumer],
})
export class ConsumerModule {}
