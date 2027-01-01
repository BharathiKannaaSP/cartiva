import { paginationSchema } from './pagination.schema.js';
import z from 'zod';

export const countryStatusSchema = z.enum([
  'UNAVAILABLE',
  'PLANNED',
  'ACTIVE',
  'RESTRICTED',
  'SUSPENDED',
  'DISCONTINUED',
]);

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

export const countryIdSchema = z.uuid();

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
    { message: 'Platform availability is incompatible with country status' },
  );

// List countries

export const listCountriesSchema = paginationSchema.extend({
  status: countryStatusSchema.optional(),
  sortBy: z.enum(['name', 'code', 'createdAt', 'updatedAt']).default('name'),
});

// Inferred request types

export type CreateCountryInput = z.infer<typeof createCountrySchema>;

export type UpdateCountryInput = z.infer<typeof updateCountrySchema>;

export type UpdateCountryStatusInput = z.infer<typeof updateCountryStatusSchema>;

export type ListCountriesInput = z.infer<typeof listCountriesSchema>;

const languageConfigSchema = z.strictObject({
  code: z
    .string()
    .trim()
    .min(2)
    .max(35)
    .transform((value, ctx) => {
      try {
        const code = Intl.getCanonicalLocales(value)[0];
        if (!code || code.length > 35) throw Error('Invalid language tag');
        return code;
      } catch {
        ctx.addIssue({ code: 'custom', message: 'Invalid language tag' });
        return z.NEVER;
      }
    }),
  name: z.string().trim().min(1).max(100),
  nativeName: z.string().trim().min(1).max(100),
  direction: z.enum(['ltr', 'rtl']).default('ltr'),
});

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

const timezoneConfigSchema = z
  .string()
  .trim()
  .min(1)
  .max(100)
  .transform((value, ctx) => {
    try {
      if (value !== 'UTC' && !value.includes('/')) throw Error('Invalid timezone');
      return new Intl.DateTimeFormat('en', { timeZone: value }).resolvedOptions().timeZone;
    } catch {
      ctx.addIssue({ code: 'custom', message: 'Invalid IANA timezone' });
      return z.NEVER;
    }
  });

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
        values: data.languages.map((x) => x.code),
        selected: data.defaultLanguage,
      },
      {
        field: 'currencies',
        defaultField: 'defaultCurrency',
        values: data.currencies.map((x) => x.code),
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
      if (new Set(values).size !== values.length)
        ctx.addIssue({ code: 'custom', path: [field], message: 'Duplicate entries' });
      if (values.length ? selected === null || !values.includes(selected) : selected !== null) {
        ctx.addIssue({
          code: 'custom',
          path: [defaultField],
          message: 'Select a default from the supported values, or null for an empty list',
        });
      }
    }
  });
export type UpdateCountryConfigurationInput = z.infer<typeof updateCountryConfigurationSchema>;

export const countryResolutionActionSchema = z.enum([
  'ALLOW',
  'SELECT_LANGUAGE',
  'COUNTRY_UNAVAILABLE',
  'COMING_SOON',
  'SERVICE_SUSPENDED',
  'ACCESS_RESTRICTED',
]);

export type CountryResolutionAction = z.infer<typeof countryResolutionActionSchema>;

export const resolveCountryQuerySchema = z.strictObject({
  country: z
    .string()
    .trim()
    .regex(/^[a-zA-Z]{2}$/)
    .toUpperCase(),
  language: z.string().trim().max(35).optional(),
  platform: z.enum(['admin', 'storefront']),
});

export type ResolveCountryQuery = z.infer<typeof resolveCountryQuerySchema>;
