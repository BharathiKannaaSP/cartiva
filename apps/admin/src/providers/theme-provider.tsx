'use client';

import { ThemeProvider as NextThemesProvider } from 'next-themes';
import type { ReactNode } from 'react';

// next-themes renders an inline script that applies the theme before first paint.
// It only needs to run from the server HTML. When the provider mounts in the browser,
// a non-executable type stops React from warning about a script it will never run.
const scriptProps = typeof window === 'undefined' ? {} : { type: 'application/json' };

interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      enableColorScheme
      disableTransitionOnChange
      storageKey="cartiva-admin-appearance"
      scriptProps={scriptProps}
    >
      {children}
    </NextThemesProvider>
  );
}
