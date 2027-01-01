export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface HttpRequestOptions {
  method?: HttpMethod;

  params?: Record<string, string | number | boolean | undefined>;

  headers?: Record<string, string>;

  body?: unknown;

  timeoutMs?: number;
}
