/**
 * Runs `astro build` and fails if Astro logged any error, even when the build
 * itself completes. Astro only logs broken content references (e.g. a
 * `relatedCharacters` slug that does not exist), so CI uses this wrapper to
 * make them fatal (spec §48, §58).
 *
 * One exception: a `relatedCharacters` slug may name a Resonator whose page is not written yet. Those slugs are
 * deliberate placeholders that start linking once the page exists, so they are reported as warnings instead.
 *
 * After a clean build it runs the SEO check in check-seo.mjs (titles, descriptions, canonical, og:image, JSON-LD).
 */
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import { checkSeo } from './check-seo.mjs';

// Run Astro's CLI with the current Node binary instead of `npx`, which needs a
// shell on Windows (`npx.cmd`) and fails there with `spawn npx ENOENT`.
const astro = fileURLToPath(new URL('../node_modules/astro/bin/astro.mjs', import.meta.url));
const child = spawn(process.execPath, [astro, 'build'], {
  stdio: ['inherit', 'pipe', 'pipe'],
});
const errors = [];
const placeholders = new Set();
const isPlaceholderReference = (line) =>
  line.includes('Invalid content reference') && line.includes('(field: relatedCharacters[');

for (const stream of [child.stdout, child.stderr]) {
  stream.setEncoding('utf8');
  stream.on('data', (chunk) => {
    process.stdout.write(chunk);
    for (const line of chunk.split('\n')) {
      if (!line.includes('[ERROR]')) continue;
      if (isPlaceholderReference(line)) placeholders.add(line.trim());
      else errors.push(line.trim());
    }
  });
}

child.on('close', (code) => {
  if (code !== 0) process.exit(code ?? 1);
  if (placeholders.size > 0) {
    console.warn(`\nWarning: ${placeholders.size} relatedCharacters reference(s) name Resonators without a page yet.`);
  }
  if (errors.length > 0) {
    console.error(`\nBuild logged ${errors.length} error(s):\n${errors.join('\n')}`);
    process.exit(1);
  }
  const seoProblems = checkSeo(fileURLToPath(new URL('../dist', import.meta.url)));
  if (seoProblems.length > 0) {
    console.error(`\nSEO check found ${seoProblems.length} problem(s):\n${seoProblems.join('\n')}`);
    process.exit(1);
  }
});
