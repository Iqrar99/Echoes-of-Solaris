/** One entry in the build-time search index (`/search-index.json`). */
export interface SearchItem {
  title: string;
  /** English in-game title of an Act, searchable like `title`. */
  originalTitle?: string | undefined;
  /** Where the entry sits, e.g. `Main Story · Chapter 1`. */
  section: string;
  href: string;
  introduction?: string | undefined;
}

/** Lowercase and strip diacritics so `Jiyán` and `jiyan` match. */
export function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
}

/**
 * Rank items for a query: title prefix, then a word in the title starting with
 * the query, then the title containing it, then a match in section or
 * introduction. The English `originalTitle` ranks as a title too. Ties keep
 * index order. Every query word must match somewhere.
 */
export function searchItems(items: readonly SearchItem[], query: string, limit = Infinity): SearchItem[] {
  const q = normalize(query);
  if (q === '') return [];
  const words = q.split(/\s+/);

  const titleScore = (title: string): number => {
    if (title.startsWith(q)) return 4;
    if (title.split(/[\s\-·,.:]+/).some((word) => word.startsWith(words[0] ?? q))) return 3;
    if (title.includes(q)) return 2;
    return 1;
  };

  const score = (item: SearchItem): number => {
    const titles = [item.title, item.originalTitle ?? ''].map(normalize);
    const rest = normalize(`${item.section} ${item.introduction ?? ''}`);
    if (!words.every((word) => titles.some((title) => title.includes(word)) || rest.includes(word))) return 0;
    return Math.max(...titles.filter(Boolean).map(titleScore));
  };

  return items
    .map((item, index) => ({ item, index, score: score(item) }))
    .filter((hit) => hit.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, limit)
    .map((hit) => hit.item);
}
