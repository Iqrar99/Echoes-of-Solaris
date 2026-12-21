import { describe, expect, it } from 'vitest';

import {
  compareResonators,
  flipSort,
  hasReleaseOrder,
  matchesName,
  matchesSelection,
  selectionFromParams,
  sortFromParams,
} from '@/lib/resonator-filter';

const allowed = { attribute: ['aero', 'havoc'], weapon: ['sword'], rarity: ['4', '5'] };

describe('selectionFromParams', () => {
  it('reads repeated values and drops unknown ones', () => {
    const params = new URLSearchParams('attribute=aero&attribute=havoc&attribute=atribut&rarity=5&lang=id');
    expect(selectionFromParams(params, allowed)).toEqual({
      attribute: ['aero', 'havoc'],
      weapon: [],
      rarity: ['5'],
    });
  });
});

describe('matchesSelection', () => {
  const jiyan = { attribute: 'aero', weapon: 'broadblade', rarity: '5' };

  it('matches everything when nothing is selected', () => {
    expect(matchesSelection(jiyan, { attribute: [], weapon: [] })).toBe(true);
  });

  it('uses OR inside a group and AND across groups', () => {
    expect(matchesSelection(jiyan, { attribute: ['aero', 'havoc'], rarity: ['5'] })).toBe(true);
    expect(matchesSelection(jiyan, { attribute: ['aero'], rarity: ['4'] })).toBe(false);
  });

  it('excludes entries without a value from an active group', () => {
    expect(matchesSelection({ attribute: undefined }, { attribute: ['aero'] })).toBe(false);
    expect(matchesSelection({ attribute: undefined }, { attribute: [] })).toBe(true);
  });
});

describe('matchesName', () => {
  it('matches substrings regardless of case and diacritics', () => {
    expect(matchesName('Yangyang: Xuanling', 'XUAN')).toBe(true);
    expect(matchesName('Phœbe Çantarella', 'cant')).toBe(true);
    expect(matchesName('Jiyan', 'jinhsi')).toBe(false);
  });

  it('matches every name for an empty or blank query', () => {
    expect(matchesName('Jiyan', '')).toBe(true);
    expect(matchesName('Jiyan', '   ')).toBe(true);
  });
});

describe('sortFromParams', () => {
  const available = ['name-asc', 'name-desc'];
  it('reads a known, available sort', () => {
    expect(sortFromParams(new URLSearchParams('sort=name-desc'), available)).toBe('name-desc');
  });
  it('falls back to A-Z for missing, unknown or unavailable values', () => {
    expect(sortFromParams(new URLSearchParams(''), available)).toBe('name-asc');
    expect(sortFromParams(new URLSearchParams('sort=bintang'), available)).toBe('name-asc');
    expect(sortFromParams(new URLSearchParams('sort=release-desc'), available)).toBe('name-asc');
  });
});

describe('compareResonators', () => {
  const list = [
    { name: 'Jiyan', rarity: 5, releaseVersion: '1.0' },
    { name: 'Chixia', rarity: 4, releaseVersion: '1.0' },
    { name: 'Augusta', rarity: 5, releaseVersion: '2.6' },
    { name: 'Lynae', rarity: 5, releaseVersion: '2.10' },
    { name: 'Aalto', rarity: 4 },
  ];
  const names = (sort: Parameters<typeof compareResonators>[0]) =>
    [...list].sort(compareResonators(sort)).map((entry) => entry.name);

  it('sorts by name both ways', () => {
    expect(names('name-asc')).toEqual(['Aalto', 'Augusta', 'Chixia', 'Jiyan', 'Lynae']);
    expect(names('name-desc')).toEqual(['Lynae', 'Jiyan', 'Chixia', 'Augusta', 'Aalto']);
  });
  it('puts the newest version first, compares versions as numbers, then A-Z, unknown last', () => {
    expect(names('release-desc')).toEqual(['Lynae', 'Augusta', 'Chixia', 'Jiyan', 'Aalto']);
  });
  it('puts the oldest version first when ascending, still A-Z within a version and unknown last', () => {
    expect(names('release-asc')).toEqual(['Chixia', 'Jiyan', 'Augusta', 'Lynae', 'Aalto']);
  });
});

describe('flipSort', () => {
  it('flips the direction of the same key', () => {
    expect(flipSort('name-asc')).toBe('name-desc');
    expect(flipSort('name-desc')).toBe('name-asc');
    expect(flipSort('release-desc')).toBe('release-asc');
  });
});

describe('hasReleaseOrder', () => {
  it('needs at least two different versions', () => {
    expect(
      hasReleaseOrder([{ name: 'A', releaseVersion: '1.0' }, { name: 'B', releaseVersion: '1.0' }, { name: 'C' }]),
    ).toBe(false);
    expect(
      hasReleaseOrder([
        { name: 'A', releaseVersion: '1.0' },
        { name: 'B', releaseVersion: '2.0' },
      ]),
    ).toBe(true);
  });
});
