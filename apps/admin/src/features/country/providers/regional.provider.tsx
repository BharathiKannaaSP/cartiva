import type { ReactNode } from 'react';
import { RegionalContext, type RegionalContextValue } from '../context/regional.context';

interface RegionalProviderProps {
  children: ReactNode;
  value: RegionalContextValue;
}

export function RegionalProvider({ children, value }: RegionalProviderProps) {
  return <RegionalContext value={value}>{children}</RegionalContext>;
}
