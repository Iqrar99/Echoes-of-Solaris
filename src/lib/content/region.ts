/** One location of a chapter's `region`: a place, optionally inside a larger region (`Huanglong · Jinzhou`). */
export interface ChapterLocation {
  region?: string;
  place: string;
}

/**
 * Splits a chapter's `region` frontmatter into locations, one pill each on the Main Story index.
 * Locations are comma-separated; inside one location `·` or `|` sets the region apart from the place:
 * `Huanglong · Jinzhou, The Black Shores` -> [{ region: 'Huanglong', place: 'Jinzhou' }, { place: 'The Black Shores' }].
 */
export function parseChapterLocations(value: string | undefined): ChapterLocation[] {
  if (!value) return [];
  return value
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const [first = '', ...rest] = part.split(/\s*[·|]\s*/).filter(Boolean);
      const place = rest.join(' ');
      return place ? { region: first, place } : { place: first };
    });
}

/** Plain text for one location, for screen readers and the compact list: `Huanglong, Jinzhou`. */
export function locationLabel(location: ChapterLocation): string {
  return location.region ? `${location.region}, ${location.place}` : location.place;
}
