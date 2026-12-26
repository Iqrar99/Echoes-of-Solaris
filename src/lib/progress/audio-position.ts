/**
 * Where listeners stopped in each audio, kept in localStorage so a reload or a later visit resumes there. One small
 * record for the whole site, oldest entries dropped first.
 */

export const AUDIO_POSITION_KEY = 'eos:audio-position';

/** Seconds by audio path, in the order they were last played. */
export type AudioPositions = Record<string, number>;

const MAX_ENTRIES = 30;

/** This close to either end there is nothing worth resuming. */
const EDGE_SECONDS = 5;

/** Parses the stored record, dropping anything malformed. */
export function parseAudioPositions(raw: string | null): AudioPositions {
  try {
    const value: unknown = JSON.parse(raw ?? '{}');
    if (typeof value !== 'object' || value === null || Array.isArray(value)) return {};
    return Object.fromEntries(
      Object.entries(value).filter(
        (entry): entry is [string, number] => typeof entry[1] === 'number' && Number.isFinite(entry[1]) && entry[1] > 0,
      ),
    );
  } catch {
    return {};
  }
}

/** The record with `path` at `seconds`, or without it when that is too close to the start or the end. */
export function withAudioPosition(
  positions: AudioPositions,
  path: string,
  seconds: number,
  duration: number,
): AudioPositions {
  const others = Object.entries(positions).filter(([key]) => key !== path);
  const worthKeeping = seconds >= EDGE_SECONDS && seconds <= duration - EDGE_SECONDS;
  const entries: [string, number][] = worthKeeping ? [...others, [path, Math.floor(seconds)]] : others;
  return Object.fromEntries(entries.slice(-MAX_ENTRIES));
}
