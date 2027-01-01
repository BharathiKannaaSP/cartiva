import { Module } from '@nestjs/common';

import { DatabaseModule } from '../database/database.module.js';
import { CountryController } from './country.controller.js';
import { CountryService } from './country.service.js';

@Module({
  imports: [DatabaseModule],
  controllers: [CountryController],
  providers: [CountryService],
})
export class CountryModule {}
