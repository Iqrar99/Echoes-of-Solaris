/**
 * The "last visited content" record kept in localStorage (spec §21, §41) and
 * read by the homepage Continue Reading section (spec §23). Only story pages
 * (Acts) write it: Continue Reading resumes the story, so a Resonator visit
 * must not replace the reader's place in it.
 */

export const LAST_VISITED_KEY = 'eos:last-visited';

export interface LastVisited {
  /** Root-relative path of the content page. */
  href: string;
  title: string;
  /** Section label, e.g. `Main Story · Chapter 1`. */
  section: string;
  /** Reading progress from 0 to 100, when known. */
  progress?: number | undefined;
}

/** Parses a stored record, returning `null` for anything missing or malformed. */
export function parseLastVisited(raw: string | null): LastVisited | null {
  if (!raw) return null;
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }
  if (typeof value !== 'object' || value === null) return null;
  const { href, title, section, progress } = value as Record<string, unknown>;
  // Only same-site paths: a stored value must never send readers elsewhere.
  if (typeof href !== 'string' || !href.startsWith('/') || href.startsWith('//')) return null;
  // Records from before Continue Reading became story-only can still point at a Resonator page.
  if (!href.startsWith('/main-story/')) return null;
  if (typeof title !== 'string' || title.trim() === '') return null;
  if (typeof section !== 'string') return null;
  const validProgress = typeof progress === 'number' && Number.isFinite(progress);
  return {
    href,
    title,
    section,
    progress: validProgress ? Math.min(100, Math.max(0, Math.round(progress))) : undefined,
  };
}
