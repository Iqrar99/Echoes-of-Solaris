/**
 * With `build.format: 'file'`, `Astro.url.pathname` is `/index.html` or
 * `/resonators.html` at build time. Pages, canonical URLs and navigation use
 * the clean form (`trailingSlash: 'never'`), so normalise before comparing.
 */
export function cleanPathname(pathname: string): string {
  const clean = pathname.replace(/(?:\/index)?\.html$/, '').replace(/\/+$/, '');
  return clean === '' ? '/' : clean;
}
