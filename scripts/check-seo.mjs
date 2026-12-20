/**
 * Post-build SEO check, run by build-strict.mjs: every built page must carry a title, a description, an absolute
 * canonical and og:image, and valid JSON-LD; indexable pages must not share a title or canonical. Redirect stubs
 * (meta refresh) are skipped. Returns a list of problems; empty means the build passes.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const attr = (html, pattern) => pattern.exec(html)?.[1]?.trim() ?? '';

function htmlFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((item) => {
    const path = join(dir, item.name);
    if (item.isDirectory()) return htmlFiles(path);
    return item.name.endsWith('.html') ? [path] : [];
  });
}

export function checkSeo(distDir) {
  const problems = [];
  const titles = new Map();
  const canonicals = new Map();

  for (const file of htmlFiles(distDir)) {
    const html = readFileSync(file, 'utf8');
    const page = relative(distDir, file).replaceAll('\\', '/');
    if (/<meta http-equiv="refresh"/i.test(html)) continue;

    const report = (message) => problems.push(`${page}: ${message}`);
    const titleCount = html.match(/<title>/g)?.length ?? 0;
    const title = attr(html, /<title>([^<]*)<\/title>/);
    const description = attr(html, /<meta name="description" content="([^"]*)"/);
    const canonical = attr(html, /<link rel="canonical" href="([^"]*)"/);
    const ogImage = attr(html, /<meta property="og:image" content="([^"]*)"/);
    const noindex = /<meta name="robots" content="[^"]*noindex/.test(html);

    if (titleCount !== 1 || !title) report(`expected one non-empty <title>, found ${titleCount}`);
    if (!description) report('missing meta description');
    if (!/^https?:\/\//.test(canonical)) report(`canonical is not absolute: "${canonical}"`);
    if (!/^https?:\/\//.test(ogImage)) report(`og:image is not absolute: "${ogImage}"`);
    if (!/<html lang="id"/.test(html)) report('missing <html lang="id">');

    for (const [, json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      try {
        JSON.parse(json);
      } catch (error) {
        report(`invalid JSON-LD: ${error.message}`);
      }
    }

    if (noindex) continue;
    for (const [map, key] of [
      [titles, title],
      [canonicals, canonical],
    ]) {
      if (map.has(key)) report(`duplicates ${map.get(key)}: "${key}"`);
      else map.set(key, page);
    }
  }
  return problems;
}
