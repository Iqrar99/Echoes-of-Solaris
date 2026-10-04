import { describe, expect, it } from 'vitest';

import { slugId } from '@/content/ids';

describe('slugId', () => {
  it('uses the file name for flat collections', () => {
    expect(slugId('file')({ entry: 'jiyan.mdx', data: { slug: 'jiyan' } })).toBe('jiyan');
  });

  it('keeps the chapter folder for acts', () => {
    expect(
      slugId('nested')({
        entry: 'chapter-01/act-02.mdx',
        data: { slug: 'act-02' },
      }),
    ).toBe('chapter-01/act-02');
  });

  it('uses the folder name for chapter metadata', () => {
    expect(
      slugId('folder')({
        entry: 'chapter-01/chapter.yaml',
        data: { slug: 'chapter-01' },
      }),
    ).toBe('chapter-01');
  });

  it('rejects a slug that does not match its file', () => {
    expect(() => slugId('file')({ entry: 'jiyan.mdx', data: { slug: 'yangyang' } })).toThrow(/jiyan/);
  });
});
