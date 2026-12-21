/**
 * Reading theme for story pages (Acts and Resonators): the night default or a light paper page. Only the reading
 * area changes (the bar under the page header, the story and its table of contents); the page header with its audio
 * player, everything after the story and the rest of the site stay dark. The choice is remembered in localStorage and
 * applied before first paint by `src/scripts/reading-theme-init.js`, which repeats the key and values below.
 * A new theme (sepia, later) needs a value here, a token block in global.css and the init script's list.
 */

export const READING_THEMES = ['dark', 'light'] as const;

export type ReadingTheme = (typeof READING_THEMES)[number];

export const DEFAULT_READING_THEME: ReadingTheme = 'dark';

export const READING_THEME_KEY = 'eos:reading-theme';

/** `<html data-reading-theme>`; absent means the default. */
export const READING_THEME_ATTRIBUTE = 'data-reading-theme';

/** The stored theme, or the dark default for a missing or unknown value. */
export function parseReadingTheme(stored: string | null | undefined): ReadingTheme {
  return READING_THEMES.find((theme) => theme === stored) ?? DEFAULT_READING_THEME;
}
