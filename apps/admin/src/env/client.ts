import { clientSchema, validateEnv } from './schema';

export const clientEnv = validateEnv(clientSchema, {
  NEXT_PUBLIC_APP_URL: process.env['NEXT_PUBLIC_APP_URL'],
});
