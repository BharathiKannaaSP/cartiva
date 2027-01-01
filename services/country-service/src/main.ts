import 'reflect-metadata';
import { Logger, ShutdownSignal } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { AppConfig } from './config/config.module.js';
import { DatabaseService } from './database/database.service.js';

const logger = new Logger('Bootstrap');

const bootstrap = async () => {
  const app = await NestFactory.create(AppModule, {
    abortOnError: false,
  });

  const { env } = app.get(AppConfig);

  app.setGlobalPrefix('/api/v1');

  app.enableShutdownHooks([ShutdownSignal.SIGINT, ShutdownSignal.SIGTERM]);

  try {
    await app.get(DatabaseService).ping();
    logger.log('PostgreSQL connected');

    await app.listen(env.COUNTRY_SERVICE_PORT, env.COUNTRY_SERVICE_HOST);

    logger.log(`Country Service listening at ${await app.getUrl()}`);
  } catch (error) {
    await app.close();
    throw error;
  }
};

bootstrap().catch((error: unknown) => {
  logger.error(error instanceof Error ? error.stack : String(error));
  process.exitCode = 1;
});
