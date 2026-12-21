import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

import { articleLd, breadcrumbLd, isoDuration, jsonLdHtml, websiteLd } from '@/lib/seo';
import { contentSecurityPolicy, headersFile, r2Origin } from '@/lib/security-headers';
import { contentLastmod, frontmatterDate } from '@/lib/sitemap-lastmod';

const site = {
  name: 'Echoes of Solaris',
  description: 'Arsip lore.',
  url: 'https://example.test/',
  author: { name: 'Iqrar', url: 'https://github.com/Iqrar99' },
};

describe('isoDuration', () => {
  it('formats seconds as ISO 8601', () => {
    expect(isoDuration(725)).toBe('PT12M5S');
    expect(isoDuration(3729)).toBe('PT1H2M9S');
    expect(isoDuration(600)).toBe('PT10M');
    expect(isoDuration(0)).toBe('PT0S');
  });
});

describe('JSON-LD', () => {
  it('points the SearchAction at /search?q=', () => {
    const action = websiteLd(site)['potentialAction'] as { target: { urlTemplate: string } };
    expect(action.target.urlTemplate).toBe('https://example.test/search?q={search_term_string}');
  });

  it('numbers breadcrumbs from 1', () => {
    const list = breadcrumbLd([
      { name: 'Beranda', url: 'https://example.test/' },
      { name: 'Resonator', url: 'https://example.test/resonators' },
    ]);
    expect(list['itemListElement']).toMatchObject([{ position: 1 }, { position: 2, name: 'Resonator' }]);
  });

  it('adds audio only when there is a file, and never names the game as author', () => {
    const base = {
      url: 'https://example.test/resonators/jiyan',
      headline: 'Jiyan',
      description: 'Jenderal.',
      image: 'https://example.test/og/resonators/jiyan.jpg',
      dateModified: new Date('2026-10-04'),
      section: 'Resonator',
    };
    const silent = articleLd(site, base);
    expect(silent['audio']).toBeUndefined();
    expect(silent['dateModified']).toBe('2026-10-04');
    expect(silent['author']).toMatchObject({ name: 'Iqrar' });

    const voiced = articleLd(site, {
      ...base,
      audio: [{ name: 'Rangkuman', url: 'https://r2.test/a.m4a', seconds: 65 }],
    });
    expect(voiced['audio']).toMatchObject({
      '@type': 'AudioObject',
      contentUrl: 'https://r2.test/a.m4a',
      duration: 'PT1M5S',
    });

    const sameOrigin = articleLd(site, { ...base, audio: [{ name: 'Rangkuman', url: '/audio/a.m4a' }] });
    expect(sameOrigin['audio']).toMatchObject({ contentUrl: new URL('/audio/a.m4a', site.url).href });
  });

  it('escapes < so text cannot close the script element', () => {
    const html = jsonLdHtml([{ name: '</script><script>alert(1)</script>' }]);
    expect(html).not.toContain('<');
    expect(JSON.parse(html)['@graph'][0].name).toBe('</script><script>alert(1)</script>');
  });
});

describe('security headers', () => {
  it('takes only the https origin of the R2 URL', () => {
    expect(r2Origin('https://pub-abc.r2.dev/audio/')).toBe('https://pub-abc.r2.dev');
    expect(r2Origin('http://pub-abc.r2.dev')).toBeUndefined();
    expect(r2Origin('')).toBeUndefined();
    expect(r2Origin('not a url')).toBeUndefined();
  });

  it('allows R2 for media and keeps scripts same-origin', () => {
    const csp = contentSecurityPolicy('https://pub-abc.r2.dev');
    expect(csp).toContain("media-src 'self' https://pub-abc.r2.dev");
    expect(csp).toContain("script-src 'self' https://static.cloudflareinsights.com https://challenges.cloudflare.com;");
    expect(csp).toContain('frame-src https://challenges.cloudflare.com');
    expect(csp).not.toMatch(/script-src[^;]*unsafe/);
    expect(csp).toContain("frame-ancestors 'none'");
  });

  it('works without an R2 URL', () => {
    expect(contentSecurityPolicy(undefined)).toContain("media-src 'self';");
    expect(headersFile(undefined)).toMatch(/^\/\*\n {2}Content-Security-Policy: /);
  });

  it('caches unhashed images for a week', () => {
    expect(headersFile(undefined)).toContain(
      '/images/*\n  Cache-Control: public, max-age=604800, stale-while-revalidate=86400',
    );
  });
});

describe('sitemap lastmod', () => {
  it('reads lastUpdated from frontmatter only', () => {
    expect(frontmatterDate('---\nname: A\nlastUpdated: 2026-10-04\n---\nlastUpdated: 1999-01-01')).toBe('2026-10-04');
    expect(frontmatterDate("---\r\nlastUpdated: '2026-11-01'\r\n---\r\n")).toBe('2026-11-01');
    expect(frontmatterDate('no frontmatter')).toBeUndefined();
  });

  it('maps content files to page paths', () => {
    const dates = contentLastmod(fileURLToPath(new URL('../../content', import.meta.url)));
    expect(dates.get('/resonators/jiyan')).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(dates.get('/main-story/chapter-01/act-01')).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
