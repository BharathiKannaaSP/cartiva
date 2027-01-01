import { rateLimit } from 'express-rate-limit';

import type { Environment } from '../config/env.validation.js';

import { REQUEST_ID_HEADER } from './request-id.middleware.js';

const HEALTH_PATHS = new Set(['/health', '/health/live', '/health/ready']);

export function createRateLimitMiddleware(env: Environment) {
  return rateLimit({
    windowMs: env.API_GATEWAY_RATE_LIMIT_WINDOW_MS,

    limit: env.API_GATEWAY_RATE_LIMIT_MAX_REQUESTS,

    standardHeaders: 'draft-8',

    legacyHeaders: false,

    identifier: 'api-gateway',

    ipv6Subnet: 56,

    skip: (request) => HEALTH_PATHS.has(request.path) || request.method === 'OPTIONS',

    handler: (request, response) => {
      response.status(429).json({
        statusCode: 429,
        error: 'Too Many Requests',
        code: 'TOO_MANY_REQUESTS',
        message: 'Rate limit exceeded. Please try again later.',
        requestId: request.headers[REQUEST_ID_HEADER],
        timestamp: new Date().toISOString(),
      });
    },
  });
}
