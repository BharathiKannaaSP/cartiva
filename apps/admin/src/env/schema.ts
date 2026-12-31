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
  API_BASE_URL: httpUrl.optional(),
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
