import { existsSync } from 'node:fs';
import { loadEnvFile } from 'node:process';

import { defineConfig as ormConfig } from '@prisma/orm-postgres/config';
import { definePrismaConfig } from 'prisma/config';

import { readEnv } from './src/config/env.validation.js';

if (existsSync('.env.local')) {
  loadEnvFile('.env.local');
}

const env = readEnv();

export default definePrismaConfig({
  orm: ormConfig({
    contract: './src/database/contract.prisma',
    db: {
      connection: env.COUNTRY_DB_URL,
    },
  }),
});
