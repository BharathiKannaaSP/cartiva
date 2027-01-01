import type { ProxyRoute } from '../proxy/proxy.types.js';
import type { Environment } from './env.validation.js';

export const createProxyRoutes = (env: Environment): readonly ProxyRoute[] => {
  return [
    {
      name: 'country-service',
      prefix: '/api/v1/countries',
      target: env.COUNTRY_SERVICE_URL,
      timeoutMs: env.API_GATEWAY_PROXY_TIMEOUT_MS,
    },
  ];
};
