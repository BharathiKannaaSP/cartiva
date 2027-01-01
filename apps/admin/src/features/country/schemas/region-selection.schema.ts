import z from 'zod';

import type { CountryListItem } from '@cartiva/schemas/country';

import { countryRouteSchema, languageRouteSchema } from './regional-route.schema';

export function createRegionSelectionSchema(countries: CountryListItem[]) {
  return z
    .object({
      country: z.string().min(1, 'Please select a country'),
      language: z.string(),
    })
    .superRefine(({ country, language }, ctx) => {
      const countryResult = countryRouteSchema.safeParse(country);

      const selectedCountry = countries.find(
        (item) => item.code.toLowerCase() === country.toLowerCase(),
      );

      if (!countryResult.success || !selectedCountry) {
        ctx.addIssue({
          code: 'custom',
          path: ['country'],
          message: 'Please select a valid country',
        });

        return;
      }

      if (selectedCountry.status === 'PLANNED') {
        return;
      }

      if (
        !languageRouteSchema.safeParse(language).success ||
        !selectedCountry.languages.some((item) => item.code === language)
      ) {
        ctx.addIssue({
          code: 'custom',
          path: ['language'],
          message: 'Please select a supported language',
        });
      }
    });
}

export type RegionSelectionFormValues = z.infer<ReturnType<typeof createRegionSelectionSchema>>;
