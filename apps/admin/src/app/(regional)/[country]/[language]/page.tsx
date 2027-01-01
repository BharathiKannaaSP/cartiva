import { AppHeader } from '@/components/layout/app-header';
import { getSelectableCountries } from '@/features/country/api/get-countries';
import { RegionSwitcher } from '@/features/country/components/region-switcher';
import { Typography } from '@cartiva/ui/components/typography';

export default async function RegionalPage() {
  const countries = await getSelectableCountries();

  return (
    <main className="flex min-h-dvh flex-col">
      <AppHeader titleAs="h1" className="border-b px-6 py-4">
        <RegionSwitcher countries={countries} />
      </AppHeader>

      <section className="flex flex-1 items-center justify-center">
        <Typography as="h2" variant="h2">
          Welcome to Cartiva Admin
        </Typography>
      </section>
    </main>
  );
}
