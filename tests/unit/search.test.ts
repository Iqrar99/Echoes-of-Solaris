import { describe, expect, it } from 'vitest';

import { normalize, searchItems, type SearchItem } from '@/lib/search';

const items: SearchItem[] = [
  { title: 'Kisah Lama Jiyan', section: 'Companion Quest', href: '/companion-quests/jiyan' },
  { title: 'Jiyan', section: 'Resonator', href: '/resonators/jiyan' },
  {
    title: 'Act 1: Kebangkitan',
    originalTitle: 'Utterance of Marvels: Part I',
    section: 'Main Story · Chapter 1',
    href: '/main-story/chapter-01/act-01',
  },
  { title: 'Penjaga', section: 'Resonator', href: '/resonators/penjaga', introduction: 'Jenderal Jinzhou.' },
];

const titles = (query: string, limit?: number) => searchItems(items, query, limit).map((item) => item.title);

describe('normalize', () => {
  it('lowercases and strips diacritics', () => {
    expect(normalize('  Jiyán ')).toBe('jiyan');
  });
});

describe('searchItems', () => {
  it('returns nothing for a blank query', () => {
    expect(titles('   ')).toEqual([]);
  });

  it('ranks a title prefix above a word match inside a title', () => {
    expect(titles('jiy')).toEqual(['Jiyan', 'Kisah Lama Jiyan']);
  });

  it('matches section and introduction after titles', () => {
    expect(titles('chapter 1')).toEqual(['Act 1: Kebangkitan']);
    expect(titles('jinzhou')).toEqual(['Penjaga']);
  });

  it('matches the English original title like a title', () => {
    expect(titles('utterance')).toEqual(['Act 1: Kebangkitan']);
    expect(titles('marvels part')).toEqual(['Act 1: Kebangkitan']);
  });

  it('requires every query word to match', () => {
    expect(titles('jiyan chapter')).toEqual([]);
  });

  it('respects the limit', () => {
    expect(titles('jiyan', 1)).toEqual(['Jiyan']);
  });
});
