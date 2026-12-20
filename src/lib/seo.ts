/**
 * Structured data (schema.org JSON-LD) for search engines. Kept framework-free so it can be unit-tested; `Seo.astro`
 * serialises the result with `jsonLdHtml`. The site is an unofficial fan archive: the game appears only as the
 * `about` subject, never as author or publisher (spec §14).
 */

type Json = Record<string, unknown>;

export interface SeoSite {
  name: string;
  description: string;
  url: string;
  author: { name: string; url: string };
}

export interface Crumb {
  name: string;
  /** Absolute URL. */
  url: string;
}

export interface ArticleInput {
  /** Absolute canonical URL of the page. */
  url: string;
  headline: string;
  description: string;
  /** Absolute image URL. */
  image: string;
  dateModified: Date;
  section: string;
  audio?: AudioInput[] | undefined;
}

export interface AudioInput {
  name: string;
  /** Absolute audio URL. */
  url: string;
  /** Length in seconds, when known. */
  seconds?: number | undefined;
}

const GAME = { '@type': 'VideoGame', name: 'Wuthering Waves' } as const;

const id = (site: SeoSite, fragment: string) => new URL(`/#${fragment}`, site.url).href;

/** ISO 8601 duration (`PT12M5S`) from seconds, as schema.org expects. */
export function isoDuration(seconds: number): string {
  const whole = Math.max(0, Math.round(seconds));
  const h = Math.floor(whole / 3600);
  const m = Math.floor((whole % 3600) / 60);
  const s = whole % 60;
  return `PT${h ? `${h}H` : ''}${m ? `${m}M` : ''}${s || whole === 0 ? `${s}S` : ''}`;
}

/** The site itself, with a SearchAction for /search?q= (the search page reads `q` on load). */
export function websiteLd(site: SeoSite): Json {
  return {
    '@type': 'WebSite',
    '@id': id(site, 'website'),
    name: site.name,
    url: new URL('/', site.url).href,
    description: site.description,
    inLanguage: 'id',
    about: GAME,
    publisher: { '@id': id(site, 'publisher') },
    potentialAction: {
      '@type': 'SearchAction',
      target: { '@type': 'EntryPoint', urlTemplate: `${new URL('/search', site.url).href}?q={search_term_string}` },
      'query-input': 'required name=search_term_string',
    },
  };
}

/** Publisher: the fan project, run by its author. Not affiliated with the game's rights holder. */
export function publisherLd(site: SeoSite): Json {
  return {
    '@type': 'Organization',
    '@id': id(site, 'publisher'),
    name: site.name,
    url: new URL('/', site.url).href,
    logo: { '@type': 'ImageObject', url: new URL('/icons/icon-512.png', site.url).href, width: 512, height: 512 },
    description: 'Situs penggemar tidak resmi; tidak berafiliasi dengan Kuro Games.',
    founder: { '@type': 'Person', name: site.author.name, url: site.author.url },
  };
}

export function breadcrumbLd(crumbs: Crumb[]): Json {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: crumb.url,
    })),
  };
}

/** A story page (Resonator or Act). Audio only appears when the entry has a file. */
export function articleLd(site: SeoSite, input: ArticleInput): Json {
  const audio = (input.audio ?? []).map((item) => ({
    '@type': 'AudioObject',
    name: item.name,
    // Same-origin audio (`/audio/...`) is root-relative in the page; schema.org wants an absolute URL.
    contentUrl: new URL(item.url, site.url).href,
    encodingFormat: 'audio/mp4',
    inLanguage: 'id',
    ...(item.seconds === undefined ? {} : { duration: isoDuration(item.seconds) }),
  }));
  return {
    '@type': 'Article',
    '@id': `${input.url}#article`,
    headline: input.headline,
    description: input.description,
    url: input.url,
    mainEntityOfPage: input.url,
    image: input.image,
    dateModified: input.dateModified.toISOString().slice(0, 10),
    inLanguage: 'id',
    articleSection: input.section,
    about: GAME,
    isPartOf: { '@id': id(site, 'website') },
    author: { '@type': 'Person', name: site.author.name, url: site.author.url },
    publisher: { '@id': id(site, 'publisher') },
    ...(audio.length === 0 ? {} : { audio: audio.length === 1 ? audio[0] : audio }),
  };
}

/** One `@graph` document, safe to put inside <script type="application/ld+json">. */
export function jsonLdHtml(nodes: Json[]): string {
  // `<` escaped so text such as "</script>" in a title cannot close the element.
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }).replace(/</g, '\\u003c');
}
