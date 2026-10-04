import { describe, expect, it } from 'vitest';

import { isVisible } from '@/lib/content/status';

describe('isVisible', () => {
  it('always shows published content', () => {
    expect(isVisible('published', false)).toBe(true);
  });

  it('hides drafts unless drafts are included', () => {
    expect(isVisible('draft', false)).toBe(false);
    expect(isVisible('draft', true)).toBe(true);
  });
});
