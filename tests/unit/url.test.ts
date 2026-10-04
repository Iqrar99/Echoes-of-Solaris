import { describe, expect, it } from 'vitest';

import { cleanPathname } from '@/lib/url';

describe('cleanPathname', () => {
  it('strips build-time file names and trailing slashes', () => {
    expect(cleanPathname('/index.html')).toBe('/');
    expect(cleanPathname('/')).toBe('/');
    expect(cleanPathname('/characters.html')).toBe('/characters');
    expect(cleanPathname('/main-story/chapter-01/index.html')).toBe('/main-story/chapter-01');
    expect(cleanPathname('/characters/')).toBe('/characters');
  });
});
