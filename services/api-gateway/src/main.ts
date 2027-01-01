import 'reflect-metadata';
import { Logger, ShutdownSignal } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { AppConfig } from './config/config.module.js';
import { requestIdMiddleware } from './middleware/request-id.middleware.js';
import { requestLoggerMiddleware } from './middleware/request-logger.middleware.js';
import { configureSecurity } from './config/security.config.js';
import { createRateLimitMiddleware } from './middleware/rate-limit.middleware.js';
import { registerProxyRoutes } from './proxy/proxy.registry.js';

const logger = new Logger('Bootstrap');

const bootstrap = async () => {
  const app = await NestFactory.create(AppModule, {
    abortOnError: false,
    bodyParser: false,
  });

  try {
    const { env } = app.get(AppConfig);

    app.use(requestIdMiddleware);
    app.use(requestLoggerMiddleware);
    configureSecurity(app, env);
    app.use(createRateLimitMiddleware(env));
    registerProxyRoutes(app, env);

    app.enableShutdownHooks([ShutdownSignal.SIGINT, ShutdownSignal.SIGTERM]);

    await app.listen(env.API_GATEWAY_PORT, env.API_GATEWAY_HOST);

    logger.log(`API Gateway listening at ${await app.getUrl()}`);
  } catch (error) {
    await app.close();
    throw error;
  }
};

bootstrap().catch((error: unknown) => {
  logger.error(error instanceof Error ? error.stack : String(error));
  process.exitCode = 1;
});
