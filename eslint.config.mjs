import { defineConfig, globalIgnores } from 'eslint/config';
import base from '@cartiva/eslint-config/base';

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
  ]),
  ...base,
);
