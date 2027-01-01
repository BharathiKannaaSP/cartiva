import { PageState } from '@/components/feedback/page-state';
import { getSelectableCountries } from '@/features/country/api/get-countries';
import { RegionSelectionDialog } from '@/features/country/components/region-selection-dialog';
import { getRegionalPreferences } from '@/features/country/lib/regional-preferences';
import { Typography } from '@cartiva/ui/components/typography';
import { Globe } from 'lucide-react';
import { redirect } from 'next/navigation';

export default async function HomePage() {
  const preferences = await getRegionalPreferences();

  if (preferences) {
    redirect(`/${preferences.country}/${encodeURIComponent(preferences.language)}`);
  }

  const countries = await getSelectableCountries();

  if (countries.length === 0) {
    return (
      <PageState
        icon={<Globe className="size-7" />}
        label="Regional availability"
        title="We're expanding soon"
        description="Cartiva Admin is not available in any region yet. Please check back later."
      />
    );
  }

  return (
    <main className="flex min-h-dvh flex-col bg-background">
      <header className="flex items-center justify-between border-b px-6 py-4">
        <Typography as="h1" variant="h3" className="uppercase tracking-widest">
          Cartiva.
        </Typography>
      </header>

      <div className="flex-1">
        <RegionSelectionDialog countries={countries} open required />
      </div>

      <footer className="px-6 py-5 text-center">
        <Typography variant="caption" tone="muted">
          © {new Date().getFullYear()} Cartiva Admin
        </Typography>
      </footer>
    </main>
  );
}
