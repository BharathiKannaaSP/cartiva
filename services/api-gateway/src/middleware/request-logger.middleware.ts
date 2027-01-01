import { Logger } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import { REQUEST_ID_HEADER } from './request-id.middleware.js';

const logger = new Logger('HTTP');

export const requestLoggerMiddleware = (
  request: Request,
  response: Response,
  next: NextFunction,
): void => {
  const startedAt = performance.now();
  const requestId = request.headers[REQUEST_ID_HEADER];

  const { method, path } = request;

  let logged = false;

  const logRequest = (aborted: boolean) => {
    if (logged) {
      return;
    }
    logged = true;

    const durationSeconds = Number(((performance.now() - startedAt) / 1000).toFixed(3));

    const entry = {
      requestId,
      method,
      path,
      statusCode: aborted ? null : response.statusCode,
      durationSeconds,
      aborted,
    };

    if (aborted || response.statusCode >= 500) {
      logger.error(entry);
    } else if (response.statusCode >= 400) {
      logger.warn(entry);
    } else {
      logger.log(entry);
    }
  };

  response.once('finish', () => {
    logRequest(false);
  });

  response.once('close', () => {
    if (!response.writableFinished) {
      logRequest(true);
    }
  });

  next();
};
