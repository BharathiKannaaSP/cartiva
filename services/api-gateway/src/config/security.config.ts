import helmet from 'helmet';
import type { INestApplication } from '@nestjs/common';
import type { Environment } from './env.validation.js';

export const configureSecurity = (app: INestApplication, env: Environment): void => {
  app.use(
    helmet({
      strictTransportSecurity:
        env.NODE_ENV === 'production'
          ? {
              maxAge: 31_536_000,
              includeSubDomains: true,
            }
          : false,
    }),
  );

  app.enableCors({
    origin: [...env.API_GATEWAY_CORS_ORIGINS],
    credentials: true,
    methods: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
    exposedHeaders: ['x-request-id'],

    maxAge: 86400,

    optionsSuccessStatus: 204,
  });
};
