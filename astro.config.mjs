import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

const site = 'https://beastry.app';

export default defineConfig({
  site,
  trailingSlash: 'never',
  build: {
    // /zh/projects is served from zh/projects.html, so the canonical URL has no trailing slash.
    format: 'file',
  },
  integrations: [
    sitemap({
      // The root only redirects to /zh or /en.
      filter: (page) => page !== `${site}/`,
      // Product pages copied into public/ (Octoshot keeps its own sitemap, listed in robots.txt).
      customPages: [`${site}/stow/`, `${site}/mijiabar/`, `${site}/mijiabar/zh-CN`, `${site}/mijiabar/zh-TW`],
      i18n: {
        defaultLocale: 'zh',
        locales: { zh: 'zh-Hans', en: 'en' },
      },
    }),
  ],
});
