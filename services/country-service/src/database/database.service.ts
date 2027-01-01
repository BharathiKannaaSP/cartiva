import { Inject, Injectable, Logger, type OnApplicationShutdown } from '@nestjs/common';

import postgres from '@prisma/orm-postgres/runtime';
import { contractFromJson } from '@prisma/orm-postgres/static';
import { Pool } from 'pg';

import { AppConfig } from '../config/config.module.js';
import type { Contract } from './contract.d.js';
import contractJson from './contract.json' with { type: 'json' };

const contract = contractFromJson<Contract>(contractJson);

@Injectable()
export class DatabaseService implements OnApplicationShutdown {
  private readonly logger = new Logger(DatabaseService.name);

  private readonly pool: Pool;

  readonly db;

  constructor(@Inject(AppConfig) config: AppConfig) {
    const { env } = config;

    this.pool = new Pool({
      application_name: 'cartiva-country-service',

      connectionString: env.COUNTRY_DB_URL,

      max: env.COUNTRY_DB_POOL_MAX,
      connectionTimeoutMillis: env.COUNTRY_DB_CONNECT_TIMEOUT_MS,
      idleTimeoutMillis: env.COUNTRY_DB_IDLE_TIMEOUT_MS,
      statement_timeout: env.COUNTRY_DB_STATEMENT_TIMEOUT_MS,
    });

    this.pool.on('error', () => {
      this.logger.error('An idle PostgreSQL connection failed');
    });

    this.db = postgres({
      contract,
      pg: this.pool,
    });
  }

  async ping(): Promise<void> {
    await this.pool.query('SELECT 1');
  }

  async onApplicationShutdown(): Promise<void> {
    try {
      await this.db.close();
    } finally {
      await this.pool.end();
    }

    this.logger.log('PostgreSQL pool closed');
  }

  get connectionPool(): Pool {
    return this.pool;
  }
}
