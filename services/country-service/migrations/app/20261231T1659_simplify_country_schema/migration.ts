#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/bf6c2b28b263ac2c0526f3b2f54fa0b560137d48a3daeeb90714fc9f57c79a39/contract';
import startContract from '../../snapshots/bf6c2b28b263ac2c0526f3b2f54fa0b560137d48a3daeeb90714fc9f57c79a39/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/c380ada6d9736ba3f141704c90c4e43a1f1078b61c3683339f40badb2a142dc2/contract';
import endContract from '../../snapshots/c380ada6d9736ba3f141704c90c4e43a1f1078b61c3683339f40badb2a142dc2/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, lit, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropTable({ schema: 'public', table: 'country_currencies' }),
      this.dropTable({ schema: 'public', table: 'country_languages' }),
      this.dropTable({ schema: 'public', table: 'country_timezones' }),
      this.dropTable({ schema: 'public', table: 'currencies' }),
      this.dropTable({ schema: 'public', table: 'languages' }),
      this.dropTable({ schema: 'public', table: 'timezones' }),
      this.addColumn({
        schema: 'public',
        table: 'countries',
        column: col('currencies', 'jsonb', {
          notNull: true,
          default: lit([]),
          codecRef: { codecId: 'pg/jsonb@1' },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'countries',
        column: col('default_currency', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'countries',
        column: col('default_language', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'countries',
        column: col('default_timezone', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'countries',
        column: col('languages', 'jsonb', {
          notNull: true,
          default: lit([]),
          codecRef: { codecId: 'pg/jsonb@1' },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'countries',
        column: col('timezones', 'jsonb', {
          notNull: true,
          default: lit([]),
          codecRef: { codecId: 'pg/jsonb@1' },
        }),
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'countries',
        constraint: 'country_config_arrays_5566fe92',
        expression: sql`jsonb_typeof(languages) = 'array' AND jsonb_typeof(currencies) = 'array' AND jsonb_typeof(timezones) = 'array'`,
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'countries',
        constraint: 'country_default_membership_0ddf5f43',
        expression: sql`(default_language IS NULL OR languages @> jsonb_build_array(jsonb_build_object('code', default_language))) AND (default_currency IS NULL OR currencies @> jsonb_build_array(jsonb_build_object('code', default_currency))) AND (default_timezone IS NULL OR timezones @> jsonb_build_array(default_timezone))`,
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'countries',
        constraint: 'country_operational_defaults_c7e0925d',
        expression: sql`(status NOT IN ('ACTIVE', 'RESTRICTED') AND NOT admin_enabled AND NOT storefront_enabled) OR (default_language IS NOT NULL AND default_currency IS NOT NULL AND default_timezone IS NOT NULL)`,
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'countries',
        constraint: 'country_platform_status_a11e5933',
        expression: sql`(NOT admin_enabled OR status IN ('PLANNED', 'ACTIVE', 'RESTRICTED')) AND (NOT storefront_enabled OR status = 'ACTIVE')`,
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
