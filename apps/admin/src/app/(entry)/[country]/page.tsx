import { resolveCountry } from '@/features/country/api/resolve-country';
import { CountryAvailability } from '@/features/country/components/country-availability';
import { getRegionalPath } from '@/features/country/lib/regional-path';
import { getRegionalPreferences } from '@/features/country/lib/regional-preferences';
import { countryRouteSchema } from '@/features/country/schemas/regional-route.schema';
import { notFound, redirect } from 'next/navigation';

interface CountryPageProps {
  params: Promise<{
    country: string;
  }>;
}

export default async function CountryPage({ params }: CountryPageProps) {
  const { country: requestedCountry } = await params;

  const result = countryRouteSchema.safeParse(requestedCountry);

  if (!result.success) {
    notFound();
  }

  const country = result.data;

  const resolution = await resolveCountry(country);

  if (resolution.action === 'ALLOW' || resolution.action === 'SELECT_LANGUAGE') {
    const preferences = await getRegionalPreferences();

    const preferredLanguage =
      preferences?.country === country
        ? resolution.languages.find(
            (language) => language.code.toLowerCase() === preferences.language.toLowerCase(),
          )?.code
        : undefined;

    const language = preferredLanguage ?? resolution.defaultLanguage;

    redirect(getRegionalPath({ country, language }));
  }

  return <CountryAvailability resolution={resolution} />;
}
