import { satteri } from '@astrojs/markdown-satteri';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

import { annotationsPlugin } from './src/lib/content/annotations';

const site = process.env.SITE_URL ?? 'https://echoes-of-solaris.pages.dev';

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'never',
  build: {
    format: 'file',
  },
  markdown: {
    processor: satteri({
      // `[base]^(annotation)` becomes <ruby> in story text, headings, lists and tables.
      hastPlugins: [annotationsPlugin],
    }),
  },
  integrations: [mdx(), sitemap()],
  vite: {
    plugins: [tailwindcss()],
  },
});
