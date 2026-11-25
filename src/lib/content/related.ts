/**
 * Related content for a character page (spec §10, §50): the stories that
 * name a character, either as a Companion Quest's main `character` or in an
 * entry's `relatedCharacters`. Slugs are already validated by the content
 * schemas, so matching on them never produces a hand-written URL.
 */

export interface CharacterLinks {
  /** A Companion Quest's main character, when it has one. */
  character?: string | undefined;
  relatedCharacters: readonly string[];
}

/** Whether an entry links to the character with this slug. */
export function featuresCharacter(entry: CharacterLinks, slug: string): boolean {
  return entry.character === slug || entry.relatedCharacters.includes(slug);
}

/**
 * Keeps the related slugs that can be linked, in their written order, without
 * duplicates or self-links. Hidden (draft) characters drop out so a published
 * page never links to a page that is not built.
 */
export function linkableCharacters(slugs: readonly string[], self: string, visible: ReadonlySet<string>): string[] {
  return [...new Set(slugs)].filter((slug) => slug !== self && visible.has(slug));
}

/**
 * Sorts related Resonators alphabetically by display name, whatever order the
 * frontmatter lists them in. Case-insensitive, Indonesian collation; the slug
 * breaks ties so the order is stable.
 */
export function sortByName<T extends { slug: string; name: string }>(items: readonly T[]): T[] {
  return [...items].sort(
    (a, b) => a.name.localeCompare(b.name, 'id', { sensitivity: 'base' }) || a.slug.localeCompare(b.slug),
  );
}
