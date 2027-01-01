import { defineConfig, globalIgnores } from 'eslint/config';
import base from '@cartiva/eslint-config/base';
import react from '@cartiva/eslint-config/react';
import nextjs from '@cartiva/eslint-config/nextjs';

const nextApps = ['admin', 'storefront'];

export default defineConfig(
  globalIgnores([
    '**/node_modules/',
    '**/.next/',
    '**/.turbo/',
    '**/dist/',
    '**/build/',
    '**/out/',
    '**/coverage/',
    '**/playwright-report/',
    '**/test-results/',
    '**/__generated__/',
    '**/*.generated.*',
    '**/next-env.d.ts',
    '**/*.min.js',
    '**/contract.d.ts',
  ]),

  ...base,

  {
    name: 'cartiva/shared-ui',
    files: ['packages/ui/**/*.{js,jsx,ts,tsx}'],
    extends: [react],
  },

  ...nextApps.map((app) => ({
    name: `cartiva/nextjs/${app}`,
    files: [`apps/${app}/**/*.{js,jsx,ts,tsx}`],
    extends: [react, nextjs],
    settings: {
      next: {
        rootDir: `apps/${app}/`,
      },
    },
  })),
);
