import 'server-only';

import { cookies } from 'next/headers';

import { regionalRouteSchema, type RegionalRoute } from '../schemas/regional-route.schema';

const REGIONAL_COOKIES = {
  country: 'cartiva_country',
  language: 'cartiva_language',
} as const;

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
  maxAge: 60 * 60 * 24 * 365,
} as const;

export async function getRegionalPreferences(): Promise<RegionalRoute | null> {
  const cookieStore = await cookies();

  const result = regionalRouteSchema.safeParse({
    country: cookieStore.get(REGIONAL_COOKIES.country)?.value,
    language: cookieStore.get(REGIONAL_COOKIES.language)?.value,
  });

  return result.success ? result.data : null;
}

export async function setRegionalPreferences(preferences: RegionalRoute): Promise<void> {
  const { country, language } = regionalRouteSchema.parse(preferences);

  const cookieStore = await cookies();

  cookieStore.set(REGIONAL_COOKIES.country, country, COOKIE_OPTIONS);

  cookieStore.set(REGIONAL_COOKIES.language, language, COOKIE_OPTIONS);
}

export async function clearRegionalPreferences(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(REGIONAL_COOKIES.country);
  cookieStore.delete(REGIONAL_COOKIES.language);
}
