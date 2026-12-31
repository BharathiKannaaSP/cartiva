import { clientEnv } from '@/env/client';

export const siteConfig = {
  name: 'Cartiva Admin',
  shortName: 'Cartiva',
  description: 'Manage products, orders, customers and commerce operations.',
  url: clientEnv.NEXT_PUBLIC_APP_URL,
  locale: 'en-IN',
} as const;
