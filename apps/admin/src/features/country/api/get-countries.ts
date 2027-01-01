import { apiClient } from '@/lib/api/api-client';
import {
  listCountriesResponseSchema,
  type CountryListItem,
  type ListCountriesInput,
} from '@cartiva/schemas/country';
import { cache } from 'react';

export const getCountries = cache(async (params: Partial<ListCountriesInput> = {}) => {
  return apiClient.get('/api/v1/countries', listCountriesResponseSchema, { params: { ...params } });
});

export const getSelectableCountries = cache(async (): Promise<CountryListItem[]> => {
  const countries: CountryListItem[] = [];

  let page = 1;
  let hasNextPage = true;

  while (hasNextPage) {
    const response = await getCountries({
      page,
      limit: 100,
      sortBy: 'name',
      sortOrder: 'asc',
    });

    countries.push(...response.data);

    hasNextPage = response.pagination.hasNextPage;

    page += 1;
  }

  return countries.filter(
    (country) =>
      country.status === 'PLANNED' || (country.status === 'ACTIVE' && country.adminEnabled),
  );
});
