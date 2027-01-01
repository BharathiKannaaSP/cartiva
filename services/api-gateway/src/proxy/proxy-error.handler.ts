import { Logger } from '@nestjs/common';
import { ServerResponse, type IncomingMessage } from 'node:http';
import type { Socket } from 'node:net';
import type { ProxyRoute } from './proxy.types.js';
import { REQUEST_ID_HEADER } from '../middleware/request-id.middleware.js';

const logger = new Logger('ProxyError');

const TIMEOUT_CODES = new Set(['ETIMEDOUT', 'ESOCKETTIMEDOUT']);

export const handleProxyError = (
  error: Error,
  request: IncomingMessage,
  response: ServerResponse | Socket,
  route: ProxyRoute,
  timeout = false,
): void => {
  const errorCode = 'code' in error ? String(error.code) : undefined;

  const isTimeout = timeout || (errorCode !== undefined && TIMEOUT_CODES.has(errorCode));

  const statusCode = isTimeout ? 504 : 502;

  const requestId = request.headers[REQUEST_ID_HEADER];

  logger.error({
    requestId,
    service: route.name,
    method: request.method,
    errorCode,
    statusCode,
    message: error.message,
  });

  if (!(response instanceof ServerResponse)) {
    response.destroy();
    return;
  }

  if (response.destroyed || response.writableEnded) {
    return;
  }

  if (response.headersSent) {
    response.destroy();
    return;
  }

  response.statusCode = statusCode;

  response.setHeader('Content-Type', 'application/json; charset=utf-8');

  response.setHeader('Cache-Control', 'no-store');

  response.end(
    JSON.stringify({
      statusCode,
      code: isTimeout ? 'GATEWAY_TIMEOUT' : 'BAD_GATEWAY',
      message: isTimeout
        ? 'Downstream service request timed out'
        : 'Downstream service is unavailable',
      requestId,
      timestamp: new Date().toISOString(),
    }),
  );
};
