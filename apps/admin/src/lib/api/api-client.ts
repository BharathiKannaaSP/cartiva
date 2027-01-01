import 'server-only';

import type { ZodType } from 'zod';

import { serverEnv } from '@/env/server';

import { ApiError } from './api-error';

import type { ApiRequestOptions } from './api.types';

async function request<T>(
  path: string,
  schema: ZodType<T>,
  options: ApiRequestOptions = {},
): Promise<T> {
  const {
    method = 'GET',
    params,
    headers,
    body,
    timeoutMs = serverEnv.API_REQUEST_TIMEOUT_MS,
    cache = 'no-store',
    signal,
  } = options;

  const baseUrl = new URL(serverEnv.API_BASE_URL);
  const url = new URL(path, baseUrl);

  if (url.origin !== baseUrl.origin) {
    throw new ApiError({
      statusCode: 500,
      code: 'INVALID_API_URL',
      message: 'Invalid API request URL',
    });
  }

  for (const [key, value] of Object.entries(params ?? {})) {
    if (value !== undefined && value !== null) {
      url.searchParams.set(key, String(value));
    }
  }

  const requestHeaders = new Headers(headers);

  requestHeaders.set('Accept', 'application/json');

  if (body !== undefined) {
    requestHeaders.set('Content-Type', 'application/json');
  }

  const timeoutSignal = AbortSignal.timeout(timeoutMs);

  const requestSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;

  try {
    const response = await fetch(url, {
      method,
      headers: requestHeaders,
      cache,
      signal: requestSignal,
      redirect: 'error',
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });

    const requestId = response.headers.get('x-request-id') ?? undefined;

    const data: unknown =
      response.status === 204 ? undefined : await response.json().catch(() => undefined);

    if (!response.ok) {
      throw new ApiError({
        statusCode: response.status,
        code: 'API_REQUEST_FAILED',
        message: 'API request failed',
        requestId,
        details: data,
      });
    }

    const result = schema.safeParse(data);

    if (!result.success) {
      throw new ApiError({
        statusCode: 502,
        code: 'INVALID_API_RESPONSE',
        message: 'Unexpected API response structure',
        requestId,
        details: result.error.issues,
      });
    }

    return result.data;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    if (requestSignal.aborted) {
      const timedOut = requestSignal.reason === timeoutSignal.reason && timeoutSignal.aborted;

      throw new ApiError({
        statusCode: timedOut ? 504 : 499,
        code: timedOut ? 'API_TIMEOUT' : 'API_REQUEST_ABORTED',
        message: timedOut ? 'API request timed out' : 'API request was cancelled',
        cause: error,
      });
    }

    throw new ApiError({
      statusCode: 503,
      code: 'API_UNAVAILABLE',
      message: 'Unable to communicate with API Gateway',
      cause: error,
    });
  }
}

export const apiClient = {
  request,

  get<T>(
    path: string,
    schema: ZodType<T>,
    options: Omit<ApiRequestOptions, 'method' | 'body'> = {},
  ) {
    return request(path, schema, {
      ...options,
      method: 'GET',
    });
  },

  post<T>(path: string, schema: ZodType<T>, options: Omit<ApiRequestOptions, 'method'> = {}) {
    return request(path, schema, {
      ...options,
      method: 'POST',
    });
  },

  put<T>(path: string, schema: ZodType<T>, options: Omit<ApiRequestOptions, 'method'> = {}) {
    return request(path, schema, {
      ...options,
      method: 'PUT',
    });
  },

  patch<T>(path: string, schema: ZodType<T>, options: Omit<ApiRequestOptions, 'method'> = {}) {
    return request(path, schema, {
      ...options,
      method: 'PATCH',
    });
  },

  delete<T>(path: string, schema: ZodType<T>, options: Omit<ApiRequestOptions, 'method'> = {}) {
    return request(path, schema, {
      ...options,
      method: 'DELETE',
    });
  },
};
