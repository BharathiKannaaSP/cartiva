import type { RegionalRoute } from '../schemas/regional-route.schema';

export function getRegionalPath({ country, language }: RegionalRoute) {
  return `/${country}/${encodeURIComponent(language)}` as const;
}
