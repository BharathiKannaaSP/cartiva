'use client';

import { useId } from 'react';

import { Controller, useForm, useWatch } from 'react-hook-form';

import { zodResolver } from '@hookform/resolvers/zod';

import { Globe, LoaderCircle } from 'lucide-react';

import type { CountryListItem } from '@cartiva/schemas/country';

import { Button } from '@cartiva/ui/components/button';
import { Label } from '@cartiva/ui/components/label';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@cartiva/ui/components/select';

import { Typography } from '@cartiva/ui/components/typography';

import { saveRegionalPreferences } from '../actions/regional-preferences.action';

import {
  createRegionSelectionSchema,
  type RegionSelectionFormValues,
} from '../schemas/region-selection.schema';

interface RegionChooserProps {
  countries: CountryListItem[];
  initialCountry?: string;
  initialLanguage?: string;
}

export function RegionChooser({ countries, initialCountry, initialLanguage }: RegionChooserProps) {
  const countryId = useId();
  const languageId = useId();

  const initialSelection = countries.find(
    (item) => item.code.toLowerCase() === initialCountry?.toLowerCase(),
  );

  const form = useForm<RegionSelectionFormValues>({
    resolver: zodResolver(createRegionSelectionSchema(countries)),

    defaultValues: {
      country: initialSelection?.code ?? '',

      language:
        initialSelection?.languages.find((item) => item.code === initialLanguage)?.code ??
        initialSelection?.defaultLanguage ??
        initialSelection?.languages[0]?.code ??
        '',
    },

    mode: 'onChange',
  });

  const {
    control,
    handleSubmit,
    setValue,
    clearErrors,
    formState: { isSubmitting, isValid },
  } = form;

  const countryCode = useWatch({
    control,
    name: 'country',
  });

  const languageCode = useWatch({
    control,
    name: 'language',
  });

  const country = countries.find((item) => item.code === countryCode);

  const language = country?.languages.find((item) => item.code === languageCode);

  const isPlanned = country?.status === 'PLANNED';

  function handleCountryChange(value: string | null) {
    const selected = countries.find((item) => item.code === value);

    setValue('country', selected?.code ?? '', {
      shouldDirty: true,
      shouldTouch: true,
    });

    clearErrors('language');

    setValue('language', selected?.defaultLanguage ?? selected?.languages[0]?.code ?? '', {
      shouldDirty: true,
      shouldValidate: true,
    });
  }

  async function onSubmit(values: RegionSelectionFormValues) {
    const selected = countries.find((item) => item.code === values.country);

    if (!selected) {
      return;
    }

    if (selected.status === 'PLANNED') {
      window.location.assign(`/${selected.code.toLowerCase()}`);

      return;
    }

    await saveRegionalPreferences({
      country: values.country.toLowerCase(),
      language: values.language,
    });
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <Controller
        name="country"
        control={control}
        render={({ field, fieldState }) => (
          <div className="flex flex-col gap-3">
            <Label htmlFor={countryId}>Select a country or region</Label>

            <Select
              name={field.name}
              value={field.value || null}
              onValueChange={handleCountryChange}
              disabled={isSubmitting}
            >
              <SelectTrigger
                ref={field.ref}
                id={countryId}
                onBlur={field.onBlur}
                aria-invalid={fieldState.invalid}
                aria-describedby={fieldState.error ? `${countryId}-error` : undefined}
              >
                <div className="flex min-w-0 items-center gap-4">
                  <Globe aria-hidden="true" className="size-4 shrink-0" />

                  <SelectValue placeholder="Select country">{country?.name}</SelectValue>
                </div>
              </SelectTrigger>

              <SelectContent>
                {countries.map((item) => (
                  <SelectItem key={item.code} value={item.code}>
                    {item.name}

                    {item.status === 'PLANNED' && (
                      <Typography variant="small" tone={'muted'}>
                        - Coming Soon
                      </Typography>
                    )}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {fieldState.error && (
              <Typography
                id={`${countryId}-error`}
                variant="caption"
                tone="destructive"
                role="alert"
              >
                {fieldState.error.message}
              </Typography>
            )}
          </div>
        )}
      />

      {isPlanned ? (
        <div role="status" className="border bg-muted/30 p-4">
          <Typography variant="small">Coming soon</Typography>
          <Typography variant="muted">We are expanding to {country?.name}.</Typography>
        </div>
      ) : (
        <Controller
          name="language"
          control={control}
          render={({ field, fieldState }) => (
            <div className="flex flex-col gap-2">
              <Label htmlFor={languageId} className="sr-only">
                Language
              </Label>
              <Select
                name={field.name}
                value={field.value || null}
                onValueChange={(value) => field.onChange(value ?? '')}
                disabled={!country || isSubmitting}
              >
                <SelectTrigger
                  ref={field.ref}
                  id={languageId}
                  onBlur={field.onBlur}
                  aria-invalid={fieldState.invalid}
                  aria-describedby={fieldState.error ? `${languageId}-error` : undefined}
                >
                  <div className="flex min-w-0 flex-col items-start gap-0.5">
                    <Typography variant="caption" tone="muted" className="text-[10px] uppercase">
                      Language
                    </Typography>

                    <SelectValue placeholder="Select language">{language?.nativeName}</SelectValue>
                  </div>
                </SelectTrigger>

                <SelectContent>
                  {country?.languages.map((item) => (
                    <SelectItem key={item.code} value={item.code}>
                      <span lang={item.code} dir={item.direction}>
                        {item.nativeName}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {fieldState.error && (
                <Typography
                  id={`${languageId}-error`}
                  variant="caption"
                  tone="destructive"
                  role="alert"
                >
                  {fieldState.error.message}
                </Typography>
              )}
            </div>
          )}
        />
      )}

      <Button
        type="submit"
        disabled={!isValid || isSubmitting}
        className="h-14 w-full rounded-none text-sm font-medium uppercase"
      >
        {isSubmitting ? (
          <>
            <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
            Please wait
          </>
        ) : (
          'Continue'
        )}
      </Button>

      <Typography variant="body-sm" tone="muted">
        Your selected country and language will be remembered for future visits. You can change your
        regional preferences at any time.
      </Typography>
    </form>
  );
}
