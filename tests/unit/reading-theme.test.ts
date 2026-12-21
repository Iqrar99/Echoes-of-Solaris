import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import {
  DEFAULT_READING_THEME,
  parseReadingTheme,
  READING_THEME_ATTRIBUTE,
  READING_THEME_KEY,
  READING_THEMES,
} from '@/lib/reading-theme';

describe('parseReadingTheme', () => {
  it('keeps a known theme', () => {
    expect(parseReadingTheme('light')).toBe('light');
    expect(parseReadingTheme('dark')).toBe('dark');
  });

  it('falls back to dark for a missing or unknown value', () => {
    expect(DEFAULT_READING_THEME).toBe('dark');
    expect(parseReadingTheme(null)).toBe('dark');
    expect(parseReadingTheme(undefined)).toBe('dark');
    expect(parseReadingTheme('sepia')).toBe('dark');
    expect(parseReadingTheme('LIGHT')).toBe('dark');
  });
});

describe('reading-theme-init.js', () => {
  // The init script cannot import the module (it runs before any bundle), so it repeats the names: keep them in step.
  const script = readFileSync(new URL('../../src/scripts/reading-theme-init.js', import.meta.url), 'utf8');

  it('reads the same storage key and sets the same attribute', () => {
    expect(script).toContain(`'${READING_THEME_KEY}'`);
    expect(script).toContain(`'${READING_THEME_ATTRIBUTE}'`);
  });

  it('applies every non-default theme', () => {
    for (const theme of READING_THEMES.filter((value) => value !== DEFAULT_READING_THEME)) {
      expect(script).toContain(`'${theme}'`);
    }
  });
});
