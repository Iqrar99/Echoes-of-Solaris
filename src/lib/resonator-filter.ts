/**
 * Filter logic for the /resonators index. The selection lives in the URL as
 * repeated English query values (`?attribute=aero&attribute=havoc&rarity=5`),
 * the same shape a native GET form produces.
 */

export type ResonatorSelection = Record<string, readonly string[]>;

/** Reads the selected values for each key, dropping values that are not offered. */
export function selectionFromParams(
  params: URLSearchParams,
  allowed: Record<string, readonly string[]>,
): ResonatorSelection {
  return Object.fromEntries(
    Object.entries(allowed).map(([key, values]) => [key, params.getAll(key).filter((value) => values.includes(value))]),
  );
}

/**
 * OR inside a group, AND across groups. An empty group does not filter.
 * An entry missing a value (an unclassified draft) only matches groups with no selection.
 */
export function matchesSelection(entry: Record<string, string | undefined>, selection: ResonatorSelection): boolean {
  return Object.entries(selection).every(([key, values]) => {
    if (values.length === 0) return true;
    const value = entry[key];
    return value !== undefined && values.includes(value);
  });
}

/** Lowercases and strips diacritics so "rover" finds "Rôver" and "Ç" finds "c". */
export function foldName(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
}

/** Case- and diacritic-insensitive substring match; an empty query matches every name. */
export function matchesName(name: string, query: string): boolean {
  return foldName(name).includes(foldName(query));
}
