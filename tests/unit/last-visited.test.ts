import { describe, expect, it } from 'vitest';

import { parseLastVisited } from '@/lib/progress/last-visited';

describe('parseLastVisited', () => {
  const valid = { href: '/main-story/chapter-01/act-01', title: 'Act 1', section: 'Main Story · Chapter 1' };

  it('accepts a well-formed record and clamps progress', () => {
    expect(parseLastVisited(JSON.stringify({ ...valid, progress: 140.4 }))).toEqual({ ...valid, progress: 100 });
    expect(parseLastVisited(JSON.stringify(valid))).toEqual({ ...valid, progress: undefined });
  });

  it('rejects missing, malformed or off-site records', () => {
    expect(parseLastVisited(null)).toBeNull();
    expect(parseLastVisited('{oops')).toBeNull();
    expect(parseLastVisited(JSON.stringify({ ...valid, href: 'https://example.com' }))).toBeNull();
    expect(parseLastVisited(JSON.stringify({ ...valid, href: '//example.com' }))).toBeNull();
    expect(parseLastVisited(JSON.stringify({ ...valid, title: ' ' }))).toBeNull();
  });

  it('only resumes story pages', () => {
    expect(parseLastVisited(JSON.stringify({ ...valid, href: '/resonators/jiyan', section: 'Resonator' }))).toBeNull();
  });
});
