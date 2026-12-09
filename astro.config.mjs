// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Main domain. abiturbuddy.com should redirect here (set up in Cloudflare, see README).
const SITE = 'https://abiturbuddy.de';

export default defineConfig({
  site: SITE,
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [
    sitemap({
      i18n: {
        defaultLocale: 'de',
        locales: { de: 'de', tr: 'tr' },
      },
    }),
  ],
});
