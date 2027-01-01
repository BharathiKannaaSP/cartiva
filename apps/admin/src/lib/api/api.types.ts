export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export type QueryValue = string | number | boolean | null | undefined;

export interface ApiRequestOptions {
  method?: HttpMethod;
  params?: Record<string, QueryValue>;
  headers?: HeadersInit;
  body?: unknown;
  timeoutMs?: number;
  cache?: RequestCache;
  signal?: AbortSignal;
}

export interface ApiErrorOptions {
  statusCode: number;
  code: string;
  message: string;
  requestId?: string | undefined;
  details?: unknown;
  cause?: unknown;
}
