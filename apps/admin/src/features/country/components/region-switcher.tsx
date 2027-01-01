'use client';

import { useState } from 'react';

import type { CountryListItem } from '@cartiva/schemas/country';
import { Button } from '@cartiva/ui/components/button';
import { ChevronDown, Globe } from 'lucide-react';

import { RegionSelectionDialog } from './region-selection-dialog';
import { useRegion } from '../hooks/use.region';
import { Typography } from '@cartiva/ui/components/typography';

interface RegionSwitcherProps {
  countries: CountryListItem[];
}

export function RegionSwitcher({ countries }: RegionSwitcherProps) {
  const [open, setOpen] = useState(false);

  const { country, language } = useRegion();

  return (
    <>
      <Button
        type="button"
        variant="outline"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <Globe aria-hidden="true" className="size-4" />

        <Typography as="span" variant="small">
          {country.toUpperCase()} / {language.toUpperCase()}
        </Typography>

        <ChevronDown aria-hidden="true" className="size-4" />
      </Button>

      {open && (
        <RegionSelectionDialog
          countries={countries}
          initialCountry={country}
          initialLanguage={language}
          open={open}
          onOpenChange={setOpen}
        />
      )}
    </>
  );
}
