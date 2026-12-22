import { describe, expect, it } from 'vitest';

import { chapterGrid } from '@/lib/chapter-grid';

describe('chapterGrid', () => {
  it.each([
    [1, 1, 1],
    [5, 5, 1],
    [6, 3, 1],
    [7, 4, 2],
    [8, 4, 1],
    [9, 3, 1],
    [10, 5, 1],
    [11, 4, 2],
  ])('lays out %i Chapters in %i columns with the first card spanning %i', (count, columns, firstWide) => {
    expect(chapterGrid(count)).toMatchObject({ columns, firstWide });
  });

  it('fills every row at any count', () => {
    for (let count = 1; count <= 30; count++) {
      const { columns, firstWide, firstPair } = chapterGrid(count);
      expect((count - 1 + firstWide) % columns).toBe(0);
      expect((count - 1 + firstPair) % 2).toBe(0);
    }
  });
});
