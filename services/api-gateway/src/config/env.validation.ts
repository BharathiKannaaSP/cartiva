import z from 'zod';

const positiveInt = (max: number) =>
  z
    .string()
    .regex(/^[1-9]\d*$/)
    .transform(Number)
    .pipe(z.int().max(max));

const port = positiveInt(65535);
const timeout = positiveInt(2147483647);

const httpOrigin = z
  .url({
    protocol: /^https?$/,
  })
  .refine((value) => {
    const url = new URL(value);

    return !url.username && !url.password && url.pathname === '/' && !url.search && !url.hash;
  }, 'Must be a valid HTTP origin without credentials, path, query or fragment')
  .transform((value) => new URL(value).origin);

const corsOrigins = z
  .string()
  .transform((value) =>
    value
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean),
  )
  .pipe(z.array(httpOrigin).min(1))
  .transform((origins) => [...new Set(origins)])
  .readonly();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']),

  API_GATEWAY_HOST: z.union([z.ipv4(), z.ipv6()]).default('127.0.0.1'),

  API_GATEWAY_PORT: port,

  COUNTRY_SERVICE_URL: httpOrigin,

  API_GATEWAY_PROXY_TIMEOUT_MS: timeout.default(5000),

  API_GATEWAY_RATE_LIMIT_WINDOW_MS: timeout.default(60000),

  API_GATEWAY_RATE_LIMIT_MAX_REQUESTS: positiveInt(1000000).default(100),

  API_GATEWAY_CORS_ORIGINS: corsOrigins,
});

export function readEnv(values: NodeJS.ProcessEnv = process.env) {
  const result = envSchema.safeParse(values);

  if (!result.success) {
    const errors = result.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`);

    throw new Error(`Missing or invalid environment variables:\n${errors.join('\n')}`);
  }

  return Object.freeze(result.data);
}

export type Environment = ReturnType<typeof readEnv>;
