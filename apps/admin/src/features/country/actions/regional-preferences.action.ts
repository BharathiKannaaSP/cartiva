'use server';

import { redirect } from 'next/navigation';

import { resolveCountry } from '../api/resolve-country';

import { getRegionalPath } from '../lib/regional-path';
import { setRegionalPreferences, clearRegionalPreferences } from '../lib/regional-preferences';

import { regionalRouteSchema } from '../schemas/regional-route.schema';

export async function saveRegionalPreferences(input: unknown): Promise<void> {
  const result = regionalRouteSchema.safeParse(input);

  if (!result.success) {
    throw new Error('Invalid regional preferences');
  }

  const { country, language } = result.data;

  const resolution = await resolveCountry(country, language);

  if (resolution.action === 'ALLOW') {
    await setRegionalPreferences({
      country: resolution.country,
      language: resolution.language,
    });

    redirect(getRegionalPath(resolution));
  }

  redirect(getRegionalPath({ country, language }));
}

export async function resetRegionalPreferences(): Promise<void> {
  await clearRegionalPreferences();
  redirect('/');
}
