import { satteri } from '@astrojs/markdown-satteri';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, envField } from 'astro/config';

import { annotationsPlugin } from './src/lib/content/annotations';

const site = process.env.SITE_URL ?? 'https://echoes-of-solaris.pages.dev';

// Without the bucket URL, audio falls back to /audio/, which Pages does not serve: fail the Pages build loudly.
// Local builds and CI keep the fallback (see `audioUrl`).
if (process.env.CF_PAGES && !process.env.PUBLIC_R2_URL?.trim()) {
  throw new Error('PUBLIC_R2_URL is not set: add the R2 public bucket URL to the Cloudflare Pages environment.');
}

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
  env: {
    schema: {
      // Public base URL of the R2 audio bucket; frontmatter audio holds only the object key.
      PUBLIC_R2_URL: envField.string({ context: 'server', access: 'public', optional: true }),
    },
  },
  integrations: [
    mdx(),
    // /main-story/<chapter> only redirects to its section of the Main Story index; keep it out of the sitemap.
    sitemap({ filter: (page) => !/^\/main-story\/[^/]+\/?$/.test(new URL(page).pathname) }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
