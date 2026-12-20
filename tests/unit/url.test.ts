import { describe, expect, it } from 'vitest';

import { audioUrl, cleanPathname } from '@/lib/url';

describe('cleanPathname', () => {
  it('strips build-time file names and trailing slashes', () => {
    expect(cleanPathname('/index.html')).toBe('/');
    expect(cleanPathname('/')).toBe('/');
    expect(cleanPathname('/resonators.html')).toBe('/resonators');
    expect(cleanPathname('/main-story/chapter-01/index.html')).toBe('/main-story/chapter-01');
    expect(cleanPathname('/resonators/')).toBe('/resonators');
  });
});

describe('audioUrl', () => {
  it('joins a bare file name to the R2 base, with or without a trailing slash', () => {
    expect(audioUrl('jiyan.m4a', 'https://pub-x.r2.dev')).toBe('https://pub-x.r2.dev/jiyan.m4a');
    expect(audioUrl('jiyan.m4a', 'https://pub-x.r2.dev/')).toBe('https://pub-x.r2.dev/jiyan.m4a');
    expect(audioUrl('characters/jiyan.m4a', 'https://audio.example.com/eos//')).toBe(
      'https://audio.example.com/eos/characters/jiyan.m4a',
    );
  });

  it('falls back to public/audio when no base is set', () => {
    expect(audioUrl('jiyan.m4a', undefined)).toBe('/audio/jiyan.m4a');
    expect(audioUrl('jiyan.m4a', '  ')).toBe('/audio/jiyan.m4a');
  });

  it('leaves root-relative paths and full URLs alone', () => {
    expect(audioUrl('/audio/jiyan.m4a', 'https://pub-x.r2.dev')).toBe('/audio/jiyan.m4a');
    expect(audioUrl('https://cdn.example.com/a.m4a', 'https://pub-x.r2.dev')).toBe('https://cdn.example.com/a.m4a');
  });
});
