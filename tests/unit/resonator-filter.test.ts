import { describe, expect, it } from 'vitest';

import { matchesName, matchesSelection, selectionFromParams } from '@/lib/resonator-filter';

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
