import type { ReactNode } from 'react';

import RootDocument from '@/components/layout/root-document';

import { getSelectableCountries } from '@/features/country/api/get-countries';
import { resolveCountry } from '@/features/country/api/resolve-country';
import { RegionSelectionDialog } from '@/features/country/components/region-selection-dialog';
import { getRegionalPreferences } from '@/features/country/lib/regional-preferences';

import {
  countryRouteSchema,
  languageRouteSchema,
} from '@/features/country/schemas/regional-route.schema';

import { notFound } from 'next/navigation';
import { CountryAvailability } from '@/features/country/components/country-availability';
import { RegionalProvider } from '@/features/country/providers/regional.provider';

export { metadata } from '@/config/metadata';

interface RegionalLayoutProps {
  children: ReactNode;
  params: Promise<{
    country: string;
    language: string;
  }>;
}

export default async function RegionalLayout({ children, params }: RegionalLayoutProps) {
  const { country: requestedCountry, language: requestedLanguage } = await params;

  const countryResult = countryRouteSchema.safeParse(requestedCountry);

  if (!countryResult.success) {
    notFound();
  }

  const languageResult = languageRouteSchema.safeParse(requestedLanguage);

  const country = countryResult.data;

  const resolution = await resolveCountry(
    country,
    languageResult.success ? languageResult.data : undefined,
  );

  if (resolution.action === 'ALLOW' || resolution.action === 'SELECT_LANGUAGE') {
    const preferences = await getRegionalPreferences();

    if (
      resolution.action === 'ALLOW' &&
      preferences?.country === resolution.country &&
      preferences.language === resolution.language
    ) {
      return (
        <RootDocument language={resolution.language} direction={resolution.direction}>
          <RegionalProvider
            value={{
              country: resolution.country,
              language: resolution.language,
              direction: resolution.direction,
              currency: resolution.currency,
              timezone: resolution.timezone,
              defaultLanguage: resolution.defaultLanguage,
              languages: resolution.languages,
            }}
          >
            {children}
          </RegionalProvider>
        </RootDocument>
      );
    }

    const countries = await getSelectableCountries();

    return (
      <RootDocument language="en" direction="ltr">
        <main className="min-h-dvh bg-background">
          <RegionSelectionDialog
            countries={countries}
            initialCountry={resolution.country}
            initialLanguage={
              resolution.action === 'ALLOW' ? resolution.language : resolution.defaultLanguage
            }
            open
            required
          />
        </main>
      </RootDocument>
    );
  }

  return (
    <RootDocument language="en" direction="ltr">
      <CountryAvailability resolution={resolution} />
    </RootDocument>
  );
}
