'use client';

import type { CountryResolutionResponse } from '@cartiva/schemas/country';
import { createContext } from 'react';

export type RegionalContextValue = Omit<
  Extract<CountryResolutionResponse, { action: 'ALLOW' }>,
  'action'
>;

export const RegionalContext = createContext<RegionalContextValue | null>(null);
