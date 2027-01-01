import { Module } from '@nestjs/common';

import { ConfigModule } from '../config/config.module.js';
import { DatabaseModule } from '../database/database.module.js';

import { OutboxService } from './outbox.service.js';

@Module({
  imports: [ConfigModule, DatabaseModule],
  providers: [OutboxService],
})
export class OutboxModule {}
