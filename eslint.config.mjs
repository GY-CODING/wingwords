import { FlatCompat } from '@eslint/eslintrc';
import js from '@eslint/js';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const compat = new FlatCompat({
  baseDirectory: __dirname,
  recommendedConfig: js.configs.recommended,
  allConfig: js.configs.all,
});

const eslintConfig = [
  // Global ignores (an object with `rules` only ignores for its own rules).
  // `.devops` is the devops repo, which the CI checks out inside this one.
  { ignores: ['.devops/**', 'next-env.d.ts'] },

  ...compat.extends('next/core-web-vitals', 'next/typescript'),

  {
    ignores: ['.next/**/*', 'node_modules/**/*', '*.config.js'],
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_' },
      ],
    },
  },
];

export default eslintConfig;