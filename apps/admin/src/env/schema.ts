import z from 'zod';

const httpUrl = z
  .url({
    protocol: /^https?$/,
    error: 'Must be a valid HTTP or HTTPS URL',
  })
  .pipe(
    z.string().refine(
      (value) => {
        const url = new URL(value);

        return !url.username && !url.password;
      },
      {
        error: 'URL must not contain embedded credentials',
      },
    ),
  );

export const clientSchema = z.object({
  NEXT_PUBLIC_APP_URL: httpUrl,
});

export const serverSchema = z.object({
  API_BASE_URL: httpUrl,
  API_REQUEST_TIMEOUT_MS: z
    .string()
    .regex(/^[1-9]\d*$/)
    .transform(Number)
    .pipe(z.int().max(60_000))
    .default(7000),
  DEFAULT_COUNTRY: z
    .string()
    .trim()
    .regex(/^[a-zA-Z]{2}$/)
    .toLowerCase()
    .default('in'),
  DEFAULT_LANGUAGE: z.string().trim().min(2).max(35).default('en'),
});

export const envSchema = z.object({
  ...clientSchema.shape,
  ...serverSchema.shape,
});

export function validateEnv<T extends z.ZodType>(
  schema: T,
  values: Record<string, string | undefined>,
): z.output<T> {
  const result = schema.safeParse(values);
  if (!result.success) {
    const errors = result.error.issues
      .map((issue) => `- ${issue.path.join('.')}: ${issue.code}`)
      .join('\n');

    throw new Error(`Invalid environment configuration:\n${errors}`);
  }
  return result.data;
}
