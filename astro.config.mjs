import { defineConfig } from 'astro/config';

// 公開URLは環境変数 SITE_URL で上書き可（docs/ENVIRONMENT_VARIABLES.md）
export default defineConfig({
  site: process.env.SITE_URL || 'https://kanji-warikan.pages.dev',
  vite: { build: { assetsInlineLimit: 0 } },
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'always' },
});
