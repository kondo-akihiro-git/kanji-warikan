import js from '@eslint/js';
import tseslint from 'typescript-eslint';
export default [
  { ignores: ['dist/', '.astro/', 'node_modules/', 'playwright-report/', 'test-results/'] },
  js.configs.recommended,
  { files: ['*.mjs', '*.config.*'], languageOptions: { globals: { process: 'readonly' } } },
  ...tseslint.configs.recommended,
];
