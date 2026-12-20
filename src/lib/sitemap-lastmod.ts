/**
 * `<lastmod>` for the sitemap: each story page's `lastUpdated` frontmatter, read straight from the content files
 * because `astro.config.mjs` runs before content collections exist. Schemas already validate the date at build.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

/** Content folder to URL prefix; the file path below it (without `.mdx`) completes the page path. */
const SECTIONS = [
  { folder: 'characters', prefix: '/resonators' },
  { folder: 'main-story', prefix: '/main-story' },
] as const;

export function frontmatterDate(source: string): string | undefined {
  const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---/.exec(source)?.[1];
  return frontmatter && /^lastUpdated:\s*['"]?(\d{4}-\d{2}-\d{2})/m.exec(frontmatter)?.[1];
}

function mdxFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((item) => {
    const path = join(dir, item.name);
    if (item.isDirectory()) return mdxFiles(path);
    return item.name.endsWith('.mdx') ? [path] : [];
  });
}

/** Page path (`/resonators/jiyan`) to `YYYY-MM-DD`. */
export function contentLastmod(contentDir: string): Map<string, string> {
  const dates = new Map<string, string>();
  for (const { folder, prefix } of SECTIONS) {
    const root = join(contentDir, folder);
    for (const file of mdxFiles(root)) {
      const date = frontmatterDate(readFileSync(file, 'utf8'));
      const slug = relative(root, file)
        .replace(/\.mdx$/, '')
        .split(sep)
        .join('/');
      if (date) dates.set(`${prefix}/${slug}`, date);
    }
  }
  return dates;
}
