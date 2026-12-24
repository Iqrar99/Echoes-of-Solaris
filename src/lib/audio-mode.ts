/**
 * Resonator audio modes: a short summary (default) and a longer deep dive. The listener's last choice is
 * remembered across Resonator pages in localStorage.
 */

export type AudioMode = 'summary' | 'detail';

export const AUDIO_MODE_KEY = 'eos:audio-mode';

/** Mode to start in: the stored choice when that mode has audio here, otherwise the first available one. */
export function initialMode(stored: string | null, available: readonly AudioMode[]): AudioMode | undefined {
  return available.find((mode) => mode === stored) ?? available[0];
}

/** Rounded length for the mode switch label, e.g. `14 menit`; never below one minute. */
export function minutesLabel(seconds: number): string {
  return `${Math.max(1, Math.round(seconds / 60))} menit`;
}

/** Playback speeds the speed button cycles through. */
export const PLAYBACK_RATES = [1, 1.25, 1.5, 2] as const;

/** Indonesian decimal comma: `1,25×`. */
export function rateLabel(rate: number): string {
  return `${String(rate).replace('.', ',')}×`;
}

/** Step of the skip buttons and the system's skip controls. */
export const SKIP_SECONDS = 10;

/** Position after skipping `seconds` (negative goes back), kept inside the audio. */
export function skipTarget(current: number, duration: number, seconds: number): number {
  return Math.min(duration, Math.max(0, current + seconds));
}
