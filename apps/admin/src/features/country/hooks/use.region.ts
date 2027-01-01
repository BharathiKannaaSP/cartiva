'use client';

import { useContext } from 'react';

import { RegionalContext, type RegionalContextValue } from '../context/regional.context';

export function useRegion(): RegionalContextValue {
  const context = useContext(RegionalContext);

  if (!context) {
    throw new Error('useRegion must be used within a RegionalProvider');
  }

  return context;
}
