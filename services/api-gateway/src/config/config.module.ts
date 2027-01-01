import { Injectable, Module } from '@nestjs/common';
import { readEnv } from './env.validation.js';

@Injectable()
export class AppConfig {
  readonly env = readEnv();
}

@Module({
  providers: [AppConfig],
  exports: [AppConfig],
})
export class ConfigModule {}
