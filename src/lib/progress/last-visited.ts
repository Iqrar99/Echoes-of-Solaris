/**
 * The "last visited content" record kept in localStorage (spec §21, §41) and
 * read by the homepage Continue Reading section (spec §23). Only story pages
 * (Acts) write it: Continue Reading resumes the story, so a Resonator visit
 * must not replace the reader's place in it.
 */

export const LAST_VISITED_KEY = 'eos:last-visited';

/** The Act that follows, so a finished Act can hand the reader on. */
export interface NextAct {
  href: string;
  title: string;
  section: string;
}

export interface LastVisited {
  /** Root-relative path of the content page. */
  href: string;
  title: string;
  /** Section label, e.g. `Main Story · Chapter 1`. */
  section: string;
  /** Reading progress from 0 to 100, when known. */
  progress?: number | undefined;
  /** Id of the last story heading the reader passed, to resume at that heading. */
  anchor?: string | undefined;
  next?: NextAct | undefined;
}

/** Where Continue Reading sends the reader, and what it shows. */
export interface ResumeTarget {
  href: string;
  title: string;
  section: string;
  progress?: number | undefined;
  /** True when the stored Act is finished and the target is the Act after it. */
  upNext: boolean;
}

// Only story pages on this site: a stored value must never send readers elsewhere. Records from before Continue
// Reading became story-only can still point at a Resonator page, and are dropped here too.
const isStoryPath = (value: unknown): value is string =>
  typeof value === 'string' && value.startsWith('/main-story/') && !value.includes('//');

// Heading ids come from the Markdown slugger: no spaces, no characters that would break out of a URL fragment.
const isAnchor = (value: unknown): value is string =>
  typeof value === 'string' && value.length > 0 && value.length <= 200 && !/[\s#?/"'<>]/.test(value);

const nonEmpty = (value: unknown): value is string => typeof value === 'string' && value.trim() !== '';

function parseNext(value: unknown): NextAct | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { href, title, section } = value as Record<string, unknown>;
  if (!isStoryPath(href) || !nonEmpty(title) || typeof section !== 'string') return undefined;
  return { href, title, section };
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
  const { href, title, section, progress, anchor, next } = value as Record<string, unknown>;
  if (!isStoryPath(href)) return null;
  if (!nonEmpty(title)) return null;
  if (typeof section !== 'string') return null;
  const validProgress = typeof progress === 'number' && Number.isFinite(progress);
  return {
    href,
    title,
    section,
    progress: validProgress ? Math.min(100, Math.max(0, Math.round(progress))) : undefined,
    anchor: isAnchor(anchor) ? anchor : undefined,
    next: parseNext(next),
  };
}

/**
 * Keeps the furthest point reached in an Act: scrolling back up to reread, or reopening the Act at its top, must not
 * lower its progress or move the resume heading back.
 */
export function mergeProgress(previous: LastVisited | null, current: LastVisited): LastVisited {
  if (previous?.href !== current.href) return current;
  if ((current.progress ?? 0) >= (previous.progress ?? 0)) return current;
  return { ...current, progress: previous.progress, anchor: previous.anchor };
}

/**
 * A finished Act resumes at the next Act; an unfinished one at the last heading passed. Returns `null` when the
 * target is not one of `validHrefs` (the Act was removed or renamed since it was stored).
 */
export function resumeTarget(record: LastVisited, validHrefs: ReadonlySet<string>): ResumeTarget | null {
  if (record.progress === 100 && record.next) {
    const { href, title, section } = record.next;
    return validHrefs.has(href) ? { href, title, section, upNext: true } : null;
  }
  if (!validHrefs.has(record.href)) return null;
  return {
    href: record.anchor ? `${record.href}#${record.anchor}` : record.href,
    title: record.title,
    section: record.section,
    progress: record.progress,
    upNext: false,
  };
}

/** What the Act page knows about how the reader got to where they are. */
export interface ReadingTrack {
  /** The furthest point reached by reading, including progress stored by earlier visits. */
  credited: number;
  /** Progress at the previous update; `undefined` before the first. */
  last: number | undefined;
  /** Whether the reader got here by reading on from credited progress, so the position may be saved. */
  following: boolean;
}

/**
 * Advances the reading track to a new scroll position. `reach` is one screen in percentage points: a jump (a
 * table-of-contents link, an `#anchor`, a dragged scrollbar) moves further than that in one update, and only counts
 * when it lands within reach of credited progress, so peeking at the end of an Act does not mark it read. Scrolling
 * back within reach resumes tracking.
 */
export function trackReading(track: ReadingTrack, progress: number, reach: number): ReadingTrack {
  const jumped = track.last === undefined || Math.abs(progress - track.last) > reach;
  const following = (!jumped && track.following) || progress <= track.credited + reach;
  return { credited: following ? Math.max(track.credited, progress) : track.credited, last: progress, following };
}
