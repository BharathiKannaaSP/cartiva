import z from 'zod';

import { createPaginatedResponseSchema, paginationSchema } from './pagination.schema.js';

// Common schemas

export const countryStatusSchema = z.enum([
  'UNAVAILABLE',
  'PLANNED',
  'ACTIVE',
  'RESTRICTED',
  'SUSPENDED',
  'DISCONTINUED',
]);

export const countryIdSchema = z.uuid();

const countryCodeSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z]{2}$/);

const countryNameSchema = z.string().trim().min(1).max(150);

const phoneCodeSchema = z
  .string()
  .trim()
  .regex(/^\+[1-9]\d{0,8}$/);

const platformSchema = z.enum(['admin', 'storefront']);

const directionSchema = z.enum(['ltr', 'rtl']);

// Language configuration

const languageConfigSchema = z.strictObject({
  code: z
    .string()
    .trim()
    .min(2)
    .max(35)
    .transform((value, ctx) => {
      try {
        const code = Intl.getCanonicalLocales(value)[0];

        if (!code || code.length > 35) {
          throw new Error('Invalid language tag');
        }

        return code;
      } catch {
        ctx.addIssue({
          code: 'custom',
          message: 'Invalid language tag',
        });

        return z.NEVER;
      }
    }),

  name: z.string().trim().min(1).max(100),

  nativeName: z.string().trim().min(1).max(100),

  direction: directionSchema.default('ltr'),
});

// Currency configuration

const currencyConfigSchema = z.strictObject({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{3}$/),

  name: z.string().trim().min(1).max(100),

  symbol: z.string().trim().min(1).max(16),

  minorUnit: z.number().int().min(0).max(4),
});

// Timezone configuration

const timezoneConfigSchema = z
  .string()
  .trim()
  .min(1)
  .max(100)
  .transform((value, ctx) => {
    try {
      if (value !== 'UTC' && !value.includes('/')) {
        throw new Error('Invalid timezone');
      }

      return new Intl.DateTimeFormat('en', {
        timeZone: value,
      }).resolvedOptions().timeZone;
    } catch {
      ctx.addIssue({
        code: 'custom',
        message: 'Invalid IANA timezone',
      });

      return z.NEVER;
    }
  });

// Create country

export const createCountrySchema = z.strictObject({
  code: countryCodeSchema,

  alpha3Code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{3}$/),

  numericCode: z.string().regex(/^\d{3}$/),

  name: countryNameSchema,

  nativeName: countryNameSchema.nullable().exactOptional(),

  phoneCode: phoneCodeSchema.nullable().exactOptional(),
});

// Update country

export const updateCountrySchema = z
  .strictObject({
    name: countryNameSchema.exactOptional(),

    nativeName: countryNameSchema.nullable().exactOptional(),

    phoneCode: phoneCodeSchema.nullable().exactOptional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided',
  });

// Update operational status

export const updateCountryStatusSchema = z
  .strictObject({
    status: countryStatusSchema,

    adminEnabled: z.boolean(),

    storefrontEnabled: z.boolean(),
  })
  .refine(
    ({ status, adminEnabled, storefrontEnabled }) =>
      (!adminEnabled || ['PLANNED', 'ACTIVE', 'RESTRICTED'].includes(status)) &&
      (!storefrontEnabled || status === 'ACTIVE'),
    {
      message: 'Platform availability is incompatible with country status',
    },
  );

// Update country configuration

export const updateCountryConfigurationSchema = z
  .strictObject({
    languages: z.array(languageConfigSchema).max(100),

    currencies: z.array(currencyConfigSchema).max(100),

    timezones: z.array(timezoneConfigSchema).max(500),

    defaultLanguage: languageConfigSchema.shape.code.nullable(),

    defaultCurrency: currencyConfigSchema.shape.code.nullable(),

    defaultTimezone: timezoneConfigSchema.nullable(),
  })
  .superRefine((data, ctx) => {
    const groups = [
      {
        field: 'languages',
        defaultField: 'defaultLanguage',
        values: data.languages.map((item) => item.code),
        selected: data.defaultLanguage,
      },
      {
        field: 'currencies',
        defaultField: 'defaultCurrency',
        values: data.currencies.map((item) => item.code),
        selected: data.defaultCurrency,
      },
      {
        field: 'timezones',
        defaultField: 'defaultTimezone',
        values: data.timezones,
        selected: data.defaultTimezone,
      },
    ];

    for (const { field, defaultField, values, selected } of groups) {
      if (new Set(values).size !== values.length) {
        ctx.addIssue({
          code: 'custom',
          path: [field],
          message: 'Duplicate entries',
        });
      }

      const invalidDefault = values.length
        ? selected === null || !values.includes(selected)
        : selected !== null;

      if (invalidDefault) {
        ctx.addIssue({
          code: 'custom',
          path: [defaultField],
          message: 'Select a default from the supported values, or null for an empty list',
        });
      }
    }
  });

// List countries — Request

export const listCountriesSchema = paginationSchema.extend({
  status: countryStatusSchema.optional(),

  sortBy: z.enum(['name', 'code', 'createdAt', 'updatedAt']).default('name'),
});

// List countries — Response

export const countryListItemSchema = z.object({
  id: countryIdSchema,

  code: countryCodeSchema,

  name: countryNameSchema,

  nativeName: countryNameSchema.nullable(),

  status: countryStatusSchema,

  adminEnabled: z.boolean(),

  storefrontEnabled: z.boolean(),

  ...updateCountryConfigurationSchema.shape,
});

export const listCountriesResponseSchema = createPaginatedResponseSchema(countryListItemSchema);

// Country resolution actions

export const countryResolutionActionSchema = z.enum([
  'ALLOW',
  'SELECT_LANGUAGE',
  'COUNTRY_UNAVAILABLE',
  'COMING_SOON',
  'SERVICE_SUSPENDED',
  'ACCESS_RESTRICTED',
]);

// Country resolution — Request

export const resolveCountryQuerySchema = z.strictObject({
  country: countryCodeSchema,

  language: z.string().trim().max(35).optional(),

  platform: platformSchema,
});

// Country resolution — Response

const resolutionCountryCodeSchema = z.string().regex(/^[a-z]{2}$/);

const resolutionLanguageFields = {
  defaultLanguage: languageConfigSchema.shape.code,

  languages: z.array(languageConfigSchema).min(1).max(100),
};

export const countryResolutionResponseSchema = z.discriminatedUnion('action', [
  z.strictObject({
    action: z.literal('ALLOW'),

    country: resolutionCountryCodeSchema,

    language: languageConfigSchema.shape.code,

    direction: directionSchema,

    currency: currencyConfigSchema.shape.code,

    timezone: timezoneConfigSchema,

    ...resolutionLanguageFields,
  }),

  z.strictObject({
    action: z.literal('SELECT_LANGUAGE'),

    country: resolutionCountryCodeSchema,

    requestedLanguage: z.string().max(35).nullable(),

    ...resolutionLanguageFields,
  }),

  z.strictObject({
    action: z.literal('COUNTRY_UNAVAILABLE'),

    country: resolutionCountryCodeSchema,
  }),

  z.strictObject({
    action: z.literal('COMING_SOON'),

    country: resolutionCountryCodeSchema,
  }),

  z.strictObject({
    action: z.literal('SERVICE_SUSPENDED'),

    country: resolutionCountryCodeSchema,
  }),

  z.strictObject({
    action: z.literal('ACCESS_RESTRICTED'),

    country: resolutionCountryCodeSchema,
  }),
]);

// Common types

export type CountryStatus = z.infer<typeof countryStatusSchema>;

export type Platform = z.infer<typeof platformSchema>;

export type Direction = z.infer<typeof directionSchema>;

export type LanguageConfig = z.infer<typeof languageConfigSchema>;

export type CurrencyConfig = z.infer<typeof currencyConfigSchema>;

export type TimezoneConfig = z.infer<typeof timezoneConfigSchema>;

// Request types

export type CreateCountryInput = z.infer<typeof createCountrySchema>;

export type UpdateCountryInput = z.infer<typeof updateCountrySchema>;

export type UpdateCountryStatusInput = z.infer<typeof updateCountryStatusSchema>;

export type UpdateCountryConfigurationInput = z.infer<typeof updateCountryConfigurationSchema>;

export type ListCountriesInput = z.infer<typeof listCountriesSchema>;

export type ResolveCountryQuery = z.infer<typeof resolveCountryQuerySchema>;

// Response types

export type CountryListItem = z.infer<typeof countryListItemSchema>;

export type ListCountriesResponse = z.infer<typeof listCountriesResponseSchema>;

export type CountryResolutionAction = z.infer<typeof countryResolutionActionSchema>;

export type CountryResolutionResponse = z.infer<typeof countryResolutionResponseSchema>;
