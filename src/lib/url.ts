/**
 * With `build.format: 'file'`, `Astro.url.pathname` is `/index.html` or
 * `/resonators.html` at build time. Pages, canonical URLs and navigation use
 * the clean form (`trailingSlash: 'never'`), so normalise before comparing.
 */
export function cleanPathname(pathname: string): string {
  const clean = pathname.replace(/(?:\/index)?\.html$/, '').replace(/\/+$/, '');
  return clean === '' ? '/' : clean;
}

/** Base for bare audio file names when `PUBLIC_R2_URL` is unset: files in `public/audio/` during development. */
export const LOCAL_AUDIO_BASE = '/audio';

/**
 * Frontmatter names audio by its R2 object key (`phrolova_summary.m4a`); the site joins it to the bucket's public
 * URL so the domain lives in one env var. Root-relative paths and full `https://` URLs pass through unchanged.
 */
export function audioUrl(src: string, base: string | undefined): string {
  if (src.startsWith('/') || src.startsWith('https://')) return src;
  const root = (base?.trim() || LOCAL_AUDIO_BASE).replace(/\/+$/, '');
  return `${root}/${src.replace(/^\/+/, '')}`;
}
