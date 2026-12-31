import 'server-only';

import { serverSchema, validateEnv } from './schema';

export const serverEnv = validateEnv(serverSchema, process.env);
