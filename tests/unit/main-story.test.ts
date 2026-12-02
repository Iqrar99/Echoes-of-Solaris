import { describe, expect, it } from 'vitest';

import { buildReadingOrder, chapterIdOf, getAdjacentActs, labelActs } from '@/lib/content/main-story';

const chapters = [
  { id: 'chapter-02', order: 2 },
  { id: 'chapter-01', order: 1 },
];

// Deliberately shuffled, and with act files whose names disagree with `order`.
const acts = [
  { id: 'chapter-02/act-01', order: 1 },
  { id: 'chapter-01/act-03', order: 3 },
  { id: 'chapter-01/prologue', order: 1 },
  { id: 'chapter-01/act-02', order: 2 },
  { id: 'chapter-02/act-02', order: 2 },
];

describe('buildReadingOrder', () => {
  it('orders chapters and acts by their explicit order', () => {
    expect(buildReadingOrder(chapters, acts).map((entry) => entry.actId)).toEqual([
      'chapter-01/prologue',
      'chapter-01/act-02',
      'chapter-01/act-03',
      'chapter-02/act-01',
      'chapter-02/act-02',
    ]);
  });

  it('rejects duplicate act order within a chapter', () => {
    expect(() => buildReadingOrder(chapters, [...acts, { id: 'chapter-02/act-99', order: 2 }])).toThrow(/order 2/);
  });

  it('rejects acts in a folder without chapter metadata', () => {
    expect(() => buildReadingOrder(chapters, [{ id: 'chapter-09/act-01', order: 1 }])).toThrow(/chapter-09/);
  });
});

describe('getAdjacentActs', () => {
  const order = buildReadingOrder(chapters, acts);

  it('moves to the next act inside a chapter', () => {
    expect(getAdjacentActs(order, 'chapter-01/prologue').next?.actId).toBe('chapter-01/act-02');
  });

  it('crosses into the first act of the next chapter after the final act', () => {
    const { next } = getAdjacentActs(order, 'chapter-01/act-03');
    expect(next).toEqual({
      actId: 'chapter-02/act-01',
      chapterId: 'chapter-02',
    });
  });

  it('crosses back into the final act of the previous chapter', () => {
    expect(getAdjacentActs(order, 'chapter-02/act-01').previous?.actId).toBe('chapter-01/act-03');
  });

  it('has no previous at the start or next at the end', () => {
    expect(getAdjacentActs(order, 'chapter-01/prologue').previous).toBeUndefined();
    expect(getAdjacentActs(order, 'chapter-02/act-02').next).toBeUndefined();
  });
});

describe('chapterIdOf', () => {
  it('reads the chapter folder from an act id', () => {
    expect(chapterIdOf('chapter-01/act-02')).toBe('chapter-01');
  });

  it('rejects ids without a chapter folder', () => {
    expect(() => chapterIdOf('act-02')).toThrow();
  });
});

describe('labelActs', () => {
  it('numbers Acts only, so a prologue, interlude or segue does not shift later Acts', () => {
    const labels = labelActs([
      { id: 'chapter-01/prologue', kind: 'prologue' },
      { id: 'chapter-01/act-01', kind: 'act' },
      { id: 'chapter-01/interlude', kind: 'interlude' },
      { id: 'chapter-01/act-02', kind: 'act' },
      { id: 'chapter-01/segue', kind: 'segue' },
    ]);
    expect([...labels.values()]).toEqual([
      { number: undefined, label: 'Prologue' },
      { number: '01', label: 'Act 01' },
      { number: undefined, label: 'Interlude' },
      { number: '02', label: 'Act 02' },
      { number: undefined, label: 'Segue' },
    ]);
  });
});
