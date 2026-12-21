/**
 * Cloudflare Pages `_headers` file, written into `dist/` at build time (see `astro.config.mjs`) so the CSP can name
 * the R2 audio host from `PUBLIC_R2_URL` instead of hard-coding it.
 *
 * CSP notes:
 * - script-src is 'self' only: `vite.build.assetsInlineLimit: 0` keeps Astro from inlining small scripts, so every
 *   script is a file under /_astro/. JSON-LD blocks are data, not scripts, and CSP does not apply to them.
 * - style-src needs 'unsafe-inline': components set CSS custom properties through `style` attributes
 *   (`style="--i: 2"`), which hashes or nonces cannot cover. Inline style cannot run code.
 * - static.cloudflareinsights.com / cloudflareinsights.com: Cloudflare Web Analytics beacon and its reports.
 * - challenges.cloudflare.com: the Turnstile script and its iframe, loaded only when the report dialog opens.
 */

/** Origin (`https://host`) of the R2 bucket URL, or undefined when unset or not https. */
export function r2Origin(url: string | undefined): string | undefined {
  if (!url?.trim()) return undefined;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:' ? parsed.origin : undefined;
  } catch {
    return undefined;
  }
}

export function contentSecurityPolicy(r2Url: string | undefined): string {
  const r2 = r2Origin(r2Url);
  const withR2 = (...sources: string[]) => [...sources, ...(r2 ? [r2] : [])].join(' ');
  return [
    "default-src 'self'",
    "script-src 'self' https://static.cloudflareinsights.com https://challenges.cloudflare.com",
    "style-src 'self' 'unsafe-inline'",
    `img-src ${withR2("'self'", 'data:')}`,
    `media-src ${withR2("'self'")}`,
    "font-src 'self'",
    'frame-src https://challenges.cloudflare.com',
    "connect-src 'self' https://cloudflareinsights.com",
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    'upgrade-insecure-requests',
  ].join('; ');
}

export function headersFile(r2Url: string | undefined): string {
  return `/*
  Content-Security-Policy: ${contentSecurityPolicy(r2Url)}
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: DENY
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
  Cross-Origin-Opener-Policy: same-origin

# Fingerprinted build assets never change under the same name.
/_astro/*
  Cache-Control: public, max-age=31536000, immutable

/og/*
  Cache-Control: public, max-age=86400

# Image names are not fingerprinted, so cache for a week and revalidate in the background instead of immutable.
/images/*
  Cache-Control: public, max-age=604800, stale-while-revalidate=86400
`;
}
