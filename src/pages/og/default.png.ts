/**
 * Default link-preview card (1200×630): the text base with Abby, the site mascot, floating in the glow on its right.
 * Built once at build time from the same art as the homepage hero, so the card follows any change to Abby.
 */
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import type { APIRoute } from 'astro';
import sharp from 'sharp';

// Abby fits in this box, right of the text column and centred on the base's warm glow.
const ABBY_BOX = 540;
const ABBY_LEFT = 650;
const ABBY_TOP = 20;

// Builds run from the project root (npm scripts, Cloudflare Pages).
const asset = (path: string) => readFile(join(process.cwd(), 'src/assets', path));

export const GET: APIRoute = async () => {
  const abby = await sharp(await asset('home/sampul.png'))
    .trim()
    .resize(ABBY_BOX, ABBY_BOX, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();
  const image = await sharp(await asset('og/base.png'))
    .composite([{ input: abby, left: ABBY_LEFT, top: ABBY_TOP }])
    .png()
    .toBuffer();
  return new Response(new Uint8Array(image), { headers: { 'Content-Type': 'image/png' } });
};
