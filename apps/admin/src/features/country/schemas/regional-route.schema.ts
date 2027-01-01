import z from 'zod';

export const countryRouteSchema = z
  .string()
  .regex(/^[a-zA-Z]{2}$/, {
    message: 'Invalid country code format',
  })
  .toLowerCase();

export const languageRouteSchema = z.string().min(1).max(35);

export const regionalRouteSchema = z.object({
  country: countryRouteSchema,
  language: languageRouteSchema,
});

export type CountryRoute = z.infer<typeof countryRouteSchema>;

export type LanguageRoute = z.infer<typeof languageRouteSchema>;

export type RegionalRoute = z.infer<typeof regionalRouteSchema>;
