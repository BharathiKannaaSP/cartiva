import type { ApiErrorOptions } from './api.types';

export class ApiError extends Error {
  readonly statusCode: number;
  readonly code: string;
  readonly requestId: string | undefined;
  readonly details: unknown;

  constructor(options: ApiErrorOptions) {
    super(options.message, {
      cause: options.cause,
    });

    this.name = 'ApiError';
    this.statusCode = options.statusCode;
    this.code = options.code;
    this.requestId = options.requestId;
    this.details = options.details;
  }
}
