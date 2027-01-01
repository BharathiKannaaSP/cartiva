import z from 'zod';

const positiveInt = (max: number) =>
  z
    .string()
    .regex(/^[1-9]\d*$/)
    .transform(Number)
    .pipe(z.int().max(max));

const port = positiveInt(65535);
const timeout = positiveInt(2147483647);

const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']),

    COUNTRY_SERVICE_HOST: z.union([z.ipv4(), z.ipv6()]).default('127.0.0.1'),

    COUNTRY_SERVICE_PORT: port,

    COUNTRY_DB_URL: z.url({
      protocol: /^postgres(ql)?$/,
    }),

    COUNTRY_DB_POOL_MAX: positiveInt(100).default(5),

    COUNTRY_DB_CONNECT_TIMEOUT_MS: timeout.default(5000),

    COUNTRY_DB_IDLE_TIMEOUT_MS: timeout.default(30000),

    COUNTRY_DB_STATEMENT_TIMEOUT_MS: timeout.default(15000),

    REDIS_URL: z.url({
      protocol: /^rediss?$/,
    }),

    REDIS_CONNECT_TIMEOUT_MS: z.coerce.number().int().positive().default(3000),

    REDIS_COMMAND_TIMEOUT_MS: z.coerce.number().int().positive().default(1000),

    CACHE_ENABLED: z.stringbool().default(true),

    CACHE_COUNTRY_TTL_SECONDS: z.coerce.number().int().positive().default(3600),

    CACHE_COUNTRY_LIST_TTL_SECONDS: z.coerce.number().int().positive().default(900),

    CACHE_COUNTRY_NOT_FOUND_TTL_SECONDS: z.coerce.number().int().positive().default(60),

    KAFKA_BROKERS: z.string().min(1).default('localhost:29092'),
  })
  .superRefine((env, ctx) => {
    const url = new URL(env.COUNTRY_DB_URL);

    if (!url) {
      return;
    }

    const databaseName = url.pathname.slice(1);
    const sslMode = url.searchParams.get('sslmode');

    const isLocal = ['127.0.0.1', '[::1]', 'localhost'].includes(url.hostname);

    const addIssue = (message: string) => {
      ctx.addIssue({
        code: 'custom',
        path: ['COUNTRY_DB_URL'],
        message,
      });
    };

    if (!url.hostname || !url.username || !url.password || !databaseName) {
      addIssue('Database connection details are incomplete');
    }

    if (env.NODE_ENV === 'test' && databaseName !== 'cartiva_country_test') {
      addIssue('Test environment must use cartiva_country_test');
    }

    if (env.NODE_ENV !== 'test' && databaseName === 'cartiva_country_test') {
      addIssue('Test database cannot be used outside the test environment');
    }

    if (env.NODE_ENV === 'production' && databaseName === 'cartiva_country_dev') {
      addIssue('Production cannot use the development database');
    }

    if (
      sslMode !== 'verify-full' &&
      !(sslMode === 'disable' && env.NODE_ENV !== 'production' && isLocal)
    ) {
      addIssue('SSL verification is required for non-local or production databases');
    }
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
