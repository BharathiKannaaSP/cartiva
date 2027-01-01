#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/bf6c2b28b263ac2c0526f3b2f54fa0b560137d48a3daeeb90714fc9f57c79a39/contract';
import endContract from '../../snapshots/bf6c2b28b263ac2c0526f3b2f54fa0b560137d48a3daeeb90714fc9f57c79a39/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createSchema({ schema: 'public' }),
      this.createTable({
        schema: 'public',
        table: 'countries',
        columns: [
          col('admin_enabled', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('alpha3_code', 'character varying(3)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 3 } },
          }),
          col('code', 'character varying(2)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 2 } },
          }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('name', 'character varying(150)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 150 } },
          }),
          col('native_name', 'character varying(150)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 150 } },
          }),
          col('numeric_code', 'character varying(3)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 3 } },
          }),
          col('phone_code', 'character varying(10)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 10 } },
          }),
          col('status', 'text', {
            notNull: true,
            default: lit('UNAVAILABLE'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('storefront_enabled', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'countries_status_check_6d4773eb',
            sql`"status" IN ('UNAVAILABLE', 'PLANNED', 'ACTIVE', 'RESTRICTED', 'SUSPENDED', 'DISCONTINUED')`,
          ),
          checkExpression('country_alpha3_format_889ef5ba', sql`alpha3_code ~ '^[A-Z]{3}$'`),
          checkExpression('country_code_format_2040fd6d', sql`code ~ '^[A-Z]{2}$'`),
          checkExpression('country_numeric_format_003c4511', sql`numeric_code ~ '^[0-9]{3}$'`),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'country_currencies',
        columns: [
          col('country_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('currency_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('is_default', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('is_enabled', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['country_id', 'currency_id']),
          checkExpression('default_currency_enabled_c767f69a', sql`NOT is_default OR is_enabled`),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'country_languages',
        columns: [
          col('country_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('is_default', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('is_enabled', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('language_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['country_id', 'language_id']),
          checkExpression('default_language_enabled_c767f69a', sql`NOT is_default OR is_enabled`),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'country_timezones',
        columns: [
          col('country_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('is_default', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('is_enabled', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('timezone_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['country_id', 'timezone_id']),
          checkExpression('default_timezone_enabled_c767f69a', sql`NOT is_default OR is_enabled`),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'currencies',
        columns: [
          col('code', 'character varying(3)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 3 } },
          }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('minor_unit', 'int2', { notNull: true, codecRef: { codecId: 'pg/int2@1' } }),
          col('name', 'character varying(100)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 100 } },
          }),
          col('numeric_code', 'character varying(3)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 3 } },
          }),
          col('symbol', 'character varying(16)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 16 } },
          }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression('currency_code_format_e2023756', sql`code ~ '^[A-Z]{3}$'`),
          checkExpression('currency_minor_unit_range_6ddeb8de', sql`minor_unit BETWEEN 0 AND 4`),
          checkExpression('currency_numeric_format_003c4511', sql`numeric_code ~ '^[0-9]{3}$'`),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'languages',
        columns: [
          col('code', 'character varying(35)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 35 } },
          }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('direction', 'text', {
            notNull: true,
            default: lit('ltr'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('name', 'character varying(100)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 100 } },
          }),
          col('native_name', 'character varying(100)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 100 } },
          }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression('languages_direction_check_ab18ee20', sql`"direction" IN ('ltr', 'rtl')`),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'timezones',
        columns: [
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('name', 'character varying(100)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 100 } },
          }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addUnique({
        schema: 'public',
        table: 'countries',
        constraint: 'countries_alpha3_code_key',
        columns: ['alpha3_code'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'countries',
        constraint: 'countries_code_key',
        columns: ['code'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'countries',
        constraint: 'countries_numeric_code_key',
        columns: ['numeric_code'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'currencies',
        constraint: 'currencies_code_key',
        columns: ['code'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'currencies',
        constraint: 'currencies_numeric_code_key',
        columns: ['numeric_code'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'languages',
        constraint: 'languages_code_key',
        columns: ['code'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'timezones',
        constraint: 'timezones_name_key',
        columns: ['name'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'country_currencies',
        index: 'country_currencies_country_id_idx_30642658',
        columns: ['country_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'country_currencies',
        index: 'country_currencies_currency_id_idx_3e048319',
        columns: ['currency_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'country_currencies',
        index: 'country_default_currency_14f42c70',
        columns: ['country_id'],
        extras: { where: sql`is_default = true`, unique: true },
      }),
      this.createIndex({
        schema: 'public',
        table: 'country_languages',
        index: 'country_default_language_14f42c70',
        columns: ['country_id'],
        extras: { where: sql`is_default = true`, unique: true },
      }),
      this.createIndex({
        schema: 'public',
        table: 'country_languages',
        index: 'country_languages_country_id_idx_30642658',
        columns: ['country_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'country_languages',
        index: 'country_languages_language_id_idx_62e532b1',
        columns: ['language_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'country_timezones',
        index: 'country_default_timezone_14f42c70',
        columns: ['country_id'],
        extras: { where: sql`is_default = true`, unique: true },
      }),
      this.createIndex({
        schema: 'public',
        table: 'country_timezones',
        index: 'country_timezones_country_id_idx_30642658',
        columns: ['country_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'country_timezones',
        index: 'country_timezones_timezone_id_idx_1afdd975',
        columns: ['timezone_id'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'country_currencies',
        foreignKey: {
          name: 'country_currencies_country_id_fkey',
          columns: ['country_id'],
          references: { schema: 'public', table: 'countries', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'country_currencies',
        foreignKey: {
          name: 'country_currencies_currency_id_fkey',
          columns: ['currency_id'],
          references: { schema: 'public', table: 'currencies', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'country_languages',
        foreignKey: {
          name: 'country_languages_country_id_fkey',
          columns: ['country_id'],
          references: { schema: 'public', table: 'countries', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'country_languages',
        foreignKey: {
          name: 'country_languages_language_id_fkey',
          columns: ['language_id'],
          references: { schema: 'public', table: 'languages', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'country_timezones',
        foreignKey: {
          name: 'country_timezones_country_id_fkey',
          columns: ['country_id'],
          references: { schema: 'public', table: 'countries', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'country_timezones',
        foreignKey: {
          name: 'country_timezones_timezone_id_fkey',
          columns: ['timezone_id'],
          references: { schema: 'public', table: 'timezones', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
