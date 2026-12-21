/**
 * Link-preview card for each Resonator (Discord, WhatsApp, X, Facebook): the 1200×630 card base with the
 * Resonator's art set into its right side. Built once at build time; the text stays in the page title, so the image
 * needs no fonts on the build machine.
 */
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import sharp, { type OverlayOptions } from 'sharp';

import { includeDrafts, isVisible } from '@/lib/content/status';

const WIDTH = 1200;
const HEIGHT = 630;
const ART_WIDTH = 440;

export const getStaticPaths = (async () => {
  const characters = await getCollection('characters', (entry) => isVisible(entry.data.status, includeDrafts));
  return characters.map((entry) => ({
    params: { slug: entry.id },
    props: { art: entry.data.cover ?? entry.data.portrait },
  }));
}) satisfies GetStaticPaths;

// Builds run from the project root (npm scripts, Cloudflare Pages). Covers moved to `src/assets` for srcset
// (`@/data/covers`) keep their `/images/...` frontmatter path, so look there when `public` has no such file.
const localFile = (path: string) =>
  readFile(join(process.cwd(), 'public', path)).catch(() => readFile(join(process.cwd(), 'src/assets', path)));

async function loadArt(src: string): Promise<Buffer> {
  if (src.startsWith('https://')) {
    const response = await fetch(src);
    if (!response.ok) throw new Error(`Gagal mengambil gambar ${src}: ${response.status}`);
    return Buffer.from(await response.arrayBuffer());
  }
  return localFile(src);
}

// Alpha mask that fades the art's left edge out, so it melts into the card instead of cutting a hard line.
const fade = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${ART_WIDTH}" height="${HEIGHT}">
    <defs><linearGradient id="f" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.4" stop-color="#fff"/></linearGradient></defs>
    <rect width="100%" height="100%" fill="url(#f)"/>
  </svg>`,
);

export const GET: APIRoute = async ({ props }) => {
  // The text-only base, not `/og/default.png`: that card's Abby would show through the art's faded edge.
  const base = await readFile(join(process.cwd(), 'src/assets/og/base.png'));
  const layers: OverlayOptions[] = [];
  if (typeof props['art'] === 'string') {
    const art = await sharp(await loadArt(props['art']))
      .resize(ART_WIDTH, HEIGHT, { fit: 'cover', position: 'top' })
      .ensureAlpha()
      .composite([{ input: fade, blend: 'dest-in' }])
      .png()
      .toBuffer();
    layers.push({ input: art, left: WIDTH - ART_WIDTH, top: 0 });
  }
  const image = await sharp(base).composite(layers).jpeg({ quality: 82 }).toBuffer();
  return new Response(new Uint8Array(image), { headers: { 'Content-Type': 'image/jpeg' } });
};
