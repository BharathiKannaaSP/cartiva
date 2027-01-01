'use client';

import type { CountryListItem } from '@cartiva/schemas/country';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@cartiva/ui/components/dialog';

import { RegionChooser } from './region-chooser';

interface RegionSelectionDialogProps {
  countries: CountryListItem[];
  open: boolean;
  onOpenChange?: (open: boolean) => void;
  required?: boolean;
  initialCountry?: string;
  initialLanguage?: string;
}

export function RegionSelectionDialog({
  countries,
  open,
  onOpenChange,
  required = false,
  initialCountry,
  initialLanguage,
}: RegionSelectionDialogProps) {
  function handleOpenChange(value: boolean) {
    if (required && !value) {
      return;
    }

    onOpenChange?.(value);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        showCloseButton={!required}
        className="w-[calc(100%-2rem)] max-w-none gap-8 rounded-none border-none p-6 shadow-none sm:max-w-150 sm:p-10"
      >
        <DialogHeader className="text-start">
          <DialogTitle className="text-base leading-6 font-semibold uppercase">
            Which country would you like to manage?
          </DialogTitle>

          <DialogDescription className="sr-only">
            Choose your country and preferred language to continue using Cartiva Admin.
          </DialogDescription>
        </DialogHeader>

        <RegionChooser
          countries={countries}
          {...(initialCountry !== undefined ? { initialCountry } : {})}
          {...(initialLanguage !== undefined ? { initialLanguage } : {})}
        />
      </DialogContent>
    </Dialog>
  );
}
