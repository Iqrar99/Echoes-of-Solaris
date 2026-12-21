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

/** Sort orders for the index; the values are the English `?sort=` query values. `name-asc` is the default. */
export const resonatorSorts = ['name-asc', 'name-desc', 'rarity', 'release'] as const;
export type ResonatorSort = (typeof resonatorSorts)[number];

export interface SortableResonator {
  name: string;
  rarity?: number | undefined;
  releaseVersion?: string | undefined;
}

/** Reads `?sort=`, falling back to the default for a missing, unknown or unavailable value. */
export function sortFromParams(params: URLSearchParams, available: readonly string[]): ResonatorSort {
  const value = params.get('sort');
  return resonatorSorts.find((sort) => sort === value && available.includes(sort)) ?? 'name-asc';
}

/** "2.10" -> [2, 10], so versions compare numerically rather than as text. */
function versionParts(version: string | undefined): number[] | undefined {
  if (!version) return undefined;
  return version.split('.').map(Number);
}

/** Newer version first; a missing version sorts last. */
function compareRelease(a: string | undefined, b: string | undefined): number {
  const left = versionParts(a);
  const right = versionParts(b);
  if (!left || !right) return left ? -1 : right ? 1 : 0;
  for (let i = 0; i < Math.max(left.length, right.length); i++) {
    const diff = (right[i] ?? 0) - (left[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

const byName = (a: SortableResonator, b: SortableResonator) => a.name.localeCompare(b.name, 'id');

/** Comparator for each sort. Every order but Z-A breaks ties A-Z, so equal ranks read alphabetically. */
export function compareResonators(sort: ResonatorSort): (a: SortableResonator, b: SortableResonator) => number {
  switch (sort) {
    case 'name-desc':
      return (a, b) => byName(b, a);
    case 'rarity':
      return (a, b) => (b.rarity ?? 0) - (a.rarity ?? 0) || byName(a, b);
    case 'release':
      return (a, b) => compareRelease(a.releaseVersion, b.releaseVersion) || byName(a, b);
    default:
      return byName;
  }
}

/** The release sort only means something once Resonators came out in more than one version. */
export function hasReleaseOrder(resonators: readonly SortableResonator[]): boolean {
  return new Set(resonators.map((resonator) => resonator.releaseVersion).filter(Boolean)).size > 1;
}
