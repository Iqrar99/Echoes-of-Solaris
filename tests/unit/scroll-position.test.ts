import { describe, expect, it } from 'vitest';

import { lastPassed } from '@/lib/scroll-position';

describe('lastPassed', () => {
  it('picks the last item at or above the reading line', () => {
    expect(lastPassed([-900, -100, 300, 800], 300)).toBe(2);
    expect(lastPassed([-900, -100, 301, 800], 300)).toBe(1);
  });

  it('stays on the first item before any has reached the line', () => {
    expect(lastPassed([500, 900], 300)).toBe(0);
  });

  it('returns -1 for an empty list, so a Chapter without Acts marks no tick', () => {
    expect(lastPassed([], 300)).toBe(-1);
  });
});
