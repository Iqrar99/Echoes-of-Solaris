import { satteri } from '@astrojs/markdown-satteri';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

import { defineConfig, envField } from 'astro/config';

import { annotationsPlugin } from './src/lib/content/annotations';
import { headersFile } from './src/lib/security-headers';
import { contentLastmod } from './src/lib/sitemap-lastmod';

const site = process.env.SITE_URL ?? 'https://echoes-of-solaris.pages.dev';

// Pages must say where audio lives (`/audio` for the same-origin R2 route in functions/audio, or a bucket URL), so a
// forgotten variable fails the build loudly. Local builds and CI keep the public/audio fallback (see `audioUrl`).
if (process.env.CF_PAGES && !process.env.PUBLIC_R2_URL?.trim()) {
  throw new Error(
    'PUBLIC_R2_URL is not set: set it to /audio (same-origin R2 route) in the Cloudflare Pages environment.',
  );
}

const lastmods = contentLastmod(fileURLToPath(new URL('./content', import.meta.url)));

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
      // Cloudflare Turnstile site key for the "Lapor kesalahan" dialog; its secret lives only in functions/api/report.ts.
      PUBLIC_TURNSTILE_SITE_KEY: envField.string({ context: 'client', access: 'public', optional: true }),
    },
  },
  integrations: [
    mdx(),
    // /main-story/<chapter> only redirects to its section of the Main Story index; keep it out of the sitemap.
    sitemap({
      filter: (page) => !/^\/main-story\/[^/]+\/?$/.test(new URL(page).pathname),
      serialize: (item) => {
        const lastmod = lastmods.get(new URL(item.url).pathname.replace(/\/$/, ''));
        return lastmod ? { ...item, lastmod } : item;
      },
    }),
    {
      // Security and cache headers for Cloudflare Pages; the CSP names the R2 audio host (src/lib/security-headers.ts).
      name: 'eos:headers',
      hooks: {
        'astro:build:done': async ({ dir }) => {
          await writeFile(new URL('_headers', dir), headersFile(process.env.PUBLIC_R2_URL));
        },
      },
    },
  ],
  vite: {
    plugins: [tailwindcss()],
    // No inlined scripts: the CSP allows only same-origin script files (see src/lib/security-headers.ts).
    build: { assetsInlineLimit: 0 },
  },
});
