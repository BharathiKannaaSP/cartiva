import 'server-only';

import { cache } from 'react';

import {
  countryResolutionResponseSchema,
  type CountryResolutionResponse,
} from '@cartiva/schemas/country';

import { apiClient } from '@/lib/api/api-client';

export const resolveCountry = cache(
  async (country: string, language?: string): Promise<CountryResolutionResponse> => {
    return apiClient.get('/api/v1/countries/resolve', countryResolutionResponseSchema, {
      params: {
        country: country.trim().toLowerCase(),
        language: language?.trim(),
        platform: 'admin',
      },
    });
  },
);
