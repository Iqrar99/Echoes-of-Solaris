/**
 * Framework-free helpers behind the homepage "broadcast schedule" (spec §25):
 * audio durations, reading time, the decorative per-entry waveform and the
 * choice of which entry goes "on air".
 */

/** Average reading speed for Indonesian prose, in words per minute. */
const WORDS_PER_MINUTE = 200;

/** Parses an `audioDuration` value (`m:ss` or `h:mm:ss`) into seconds. */
export function parseDuration(value: string): number {
  const parts = value.split(':').map(Number);
  if (parts.length < 2 || parts.length > 3 || parts.some((part) => !Number.isInteger(part) || part < 0)) {
    throw new Error(`Durasi "${value}" harus berformat m:ss atau j:mm:ss`);
  }
  return parts.reduce((total, part) => total * 60 + part, 0);
}

/** Clock-style duration for schedule rows, e.g. `12:05` or `1:02:09`. */
export function formatClock(totalSeconds: number): string {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const rest = String(seconds % 60).padStart(2, '0');
  return hours > 0 ? `${hours}:${String(minutes).padStart(2, '0')}:${rest}` : `${minutes}:${rest}`;
}

/** Whole minutes needed to read `text`, never less than one. */
export function readingMinutes(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

/**
 * Decorative waveform bar heights in (0, 1]. The audio is not analysed; the
 * seed (an entry id) only makes each entry's signature stable across builds.
 */
export function waveformBars(seed: string, count: number): number[] {
  let state = 2166136261;
  for (const char of seed) {
    state = Math.imul(state ^ char.charCodeAt(0), 16777619);
  }
  const random = () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return Array.from({ length: count }, (_, index) => {
    // A soft envelope keeps the ends quieter, like speech fading in and out.
    const envelope = 0.55 + 0.45 * Math.sin((Math.PI * (index + 0.5)) / count);
    const height = (0.25 + 0.75 * random()) * envelope;
    return Math.round(Math.min(1, Math.max(0.12, height)) * 100) / 100;
  });
}

export interface ScheduleItem {
  id: string;
  lastUpdated: Date;
  audio?: string | undefined;
}

/** Newest first; ties keep a stable order by id so builds are reproducible. */
export function sortByLastUpdated<T extends ScheduleItem>(items: readonly T[]): T[] {
  return [...items].sort((a, b) => b.lastUpdated.getTime() - a.lastUpdated.getTime() || a.id.localeCompare(b.id));
}

/**
 * The entry featured as "Baru Mengudara": the newest entry that has an audio
 * summary, falling back to the newest entry overall when none has audio yet.
 */
export function selectOnAir<T extends ScheduleItem>(items: readonly T[]): T | undefined {
  const sorted = sortByLastUpdated(items);
  return sorted.find((item) => item.audio !== undefined) ?? sorted[0];
}
