import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    '.next/**',
    'out/**',
    'build/**',
    'public/r/**',
    'public/downloads/**',
    'src/generated/**',
    'next-env.d.ts',
    'src/registry/**/*.jsx',
  ]),
  {
    rules: {
      '@next/next/no-img-element': 'off',
    },
  },
]);

export default eslintConfig;
