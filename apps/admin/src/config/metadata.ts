import type { Metadata } from 'next';
import { siteConfig } from './site';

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
