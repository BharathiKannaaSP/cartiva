import type { Request, Response } from 'express';
import { createProxyMiddleware } from 'http-proxy-middleware';
import type { ProxyRoute } from './proxy.types.js';
import { REQUEST_ID_HEADER } from '../middleware/request-id.middleware.js';
import { handleProxyError } from './proxy-error.handler.js';

const UNTRUSTED_HEADERS = [
  'forwarded',
  'x-forwarded-for',
  'x-forwarded-host',
  'x-forwarded-port',
  'x-forwarded-proto',
  'x-forwarded-prefix',
  'x-real-ip',
  'x-user-id',
  'x-user-role',
  'x-user-roles',
  'x-user-permissions',
  'x-organization-id',
  'x-internal-service',
] as const;

export function createServiceProxy(route: ProxyRoute) {
  const timeOutRequests = new WeakSet<Request>();

  return createProxyMiddleware<Request, Response>({
    target: route.target,

    changeOrigin: true,

    pathFilter: (pathname) => pathname === route.prefix || pathname.startsWith(`${route.prefix}/`),

    proxyTimeout: route.timeoutMs,

    xfwd: false,

    followRedirects: false,

    secure: true,

    on: {
      proxyReq: (proxyRequest, request) => {
        for (const header of UNTRUSTED_HEADERS) {
          proxyRequest.removeHeader(header);
        }

        const requestId = request.headers[REQUEST_ID_HEADER];

        if (typeof requestId === 'string') {
          proxyRequest.setHeader(REQUEST_ID_HEADER, requestId);
        }

        proxyRequest.once('timeout', () => {
          timeOutRequests.add(request);
        });
      },

      proxyRes: (proxyResponse, request) => {
        delete proxyResponse.headers['x-powered-by'];
        delete proxyResponse.headers['server'];

        for (const header of Object.keys(proxyResponse.headers)) {
          if (header.startsWith('access-control-')) {
            delete proxyResponse.headers[header];
          }
        }
        const requestId = request.headers[REQUEST_ID_HEADER];

        if (typeof requestId === 'string') {
          proxyResponse.headers[REQUEST_ID_HEADER] = requestId;
        }
      },

      error: (error, request, response) => {
        handleProxyError(error, request, response, route, timeOutRequests.has(request));
      },
    },
  });
}
