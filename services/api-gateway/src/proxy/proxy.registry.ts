import { Logger } from '@nestjs/common';

import type { INestApplication } from '@nestjs/common';

import { createProxyRoutes } from '../config/routes.config.js';
import { createServiceProxy } from './proxy.factory.js';

import type { Environment } from '../config/env.validation.js';

const logger = new Logger('ProxyRegistry');

export function registerProxyRoutes(app: INestApplication, env: Environment): void {
  const routes = [...createProxyRoutes(env)].sort(
    (first, second) => second.prefix.length - first.prefix.length,
  );

  for (const route of routes) {
    app.use(createServiceProxy(route));

    logger.log(`Registered ${route.name}: ${route.prefix} -> ${route.target}`);
  }
}
