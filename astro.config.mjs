// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

const site = 'https://markware.io';

export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'never',

  integrations: [
    sitemap({
      // OG images are endpoints rather than pages, and /thank-you is noindex —
      // neither belongs in the sitemap.
      filter: (page) => !page.includes('/og/') && !page.includes('/thank-you'),
      changefreq: 'monthly',
      lastmod: new Date(),
    }),
  ],

  // Self-hosted, subset, preloaded. No font packages, no third-party requests at runtime.
  // Quicksand is the typographic personality carried over from markware.gr/v2.
  fonts: [
    {
      provider: fontProviders.google(),
      name: 'Quicksand',
      cssVariable: '--mw-font-display',
      weights: ['500 700'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['ui-sans-serif', 'system-ui', 'sans-serif'],
    },
    {
      provider: fontProviders.google(),
      name: 'Inter',
      cssVariable: '--mw-font-sans',
      weights: ['400 600'],
      styles: ['normal'],
      // Greek is needed for the Funded and GeoMix case studies. unicode-range
      // splitting means pages without Greek characters never fetch that file.
      subsets: ['latin', 'greek'],
      fallbacks: ['ui-sans-serif', 'system-ui', 'sans-serif'],
    },
    {
      provider: fontProviders.google(),
      name: 'JetBrains Mono',
      cssVariable: '--mw-font-mono',
      weights: ['400 500'],
      styles: ['normal'],
      subsets: ['latin', 'greek'],
      fallbacks: ['ui-monospace', 'monospace'],
    },
  ],

  image: {
    responsiveStyles: true,
  },

  build: {
    inlineStylesheets: 'auto',
  },

  vite: {
    plugins: [tailwindcss()],
    build: {
      cssCodeSplit: false,
    },
  },
});
