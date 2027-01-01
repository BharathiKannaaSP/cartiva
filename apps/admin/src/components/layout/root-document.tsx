import type { ReactNode } from 'react';

import { geistMono, geistSans } from '@/config/fonts';
import { ThemeProvider } from '@/providers/theme-provider';

import '@/app/globals.css';

interface RootDocumentProps {
  children: ReactNode;
  language: string;
  direction: 'ltr' | 'rtl';
}

export default function RootDocument({ children, language, direction }: RootDocumentProps) {
  return (
    <html
      lang={language}
      dir={direction}
      className={`${geistSans.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
