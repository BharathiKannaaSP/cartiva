import { createHash } from 'node:crypto';
import type { ListCountriesInput } from '@cartiva/schemas/country';

const PREFIX = 'cartiva:country:v2';

const normalizeCode = (code: string): string => code.trim().toUpperCase();

export const countryCacheKeys = {
  configurationGeneration: (code: string): string =>
    `${PREFIX}:generation:config:${normalizeCode(code)}`,

  configuration: (code: string, generation: string): string =>
    `${PREFIX}:config:${normalizeCode(code)}:${generation}`,

  listGeneration: `${PREFIX}:generation:list`,

  list: (input: ListCountriesInput, generation: string): string => {
    const normalized = {
      page: input.page,
      limit: input.limit,
      search: input.search ?? null,
      status: input.status ?? null,
      sortBy: input.sortBy,
      sortOrder: input.sortOrder,
    };

    const hash = createHash('sha256').update(JSON.stringify(normalized)).digest('hex');

    return `${PREFIX}:list:${generation}:${hash}`;
  },
};
