import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { geistMono, geistSans } from '@/config/fonts';
import { siteConfig } from '@/config/site';
import { ThemeProvider } from '@/providers/theme-provider';

import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),

  applicationName: siteConfig.name,

  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.name}`,
  },

  description: siteConfig.description,

  robots: {
    index: false,
    follow: false,
  },

  formatDetection: {
    telephone: false,
    email: false,
    address: false,
  },
};

interface RootLayoutProps {
  children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html
      lang={siteConfig.locale}
      className={`${geistSans.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
