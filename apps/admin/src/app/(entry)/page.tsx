import { PageState } from '@/components/feedback/page-state';
import { AppFooter } from '@/components/layout/app-footer';
import { AppHeader } from '@/components/layout/app-header';
import { getSelectableCountries } from '@/features/country/api/get-countries';
import { RegionSelectionDialog } from '@/features/country/components/region-selection-dialog';
import { getRegionalPath } from '@/features/country/lib/regional-path';
import { getRegionalPreferences } from '@/features/country/lib/regional-preferences';
import { Globe } from 'lucide-react';
import { redirect } from 'next/navigation';

export default async function HomePage() {
  const preferences = await getRegionalPreferences();

  if (preferences) {
    redirect(getRegionalPath(preferences));
  }

  const countries = await getSelectableCountries();

  if (countries.length === 0) {
    return (
      <PageState
        icon={<Globe />}
        label="Regional availability"
        title="We're expanding soon"
        description="Cartiva Admin is not available in any region yet. Please check back later."
      />
    );
  }

  return (
    <main className="flex min-h-dvh flex-col bg-background">
      <AppHeader titleAs="h1" className="border-b px-6 py-4" />

      <div className="flex-1">
        <RegionSelectionDialog countries={countries} open required />
      </div>

      <AppFooter className="px-6 py-5 text-center" />
    </main>
  );
}
