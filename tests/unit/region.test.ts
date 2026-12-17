import { describe, expect, it } from 'vitest';

import { locationLabel, parseChapterLocations } from '@/lib/content/region';

describe('parseChapterLocations', () => {
  it('splits locations on commas and the region from the place on a middle dot', () => {
    expect(parseChapterLocations('Huanglong · Jinzhou, The Black Shores')).toEqual([
      { region: 'Huanglong', place: 'Jinzhou' },
      { place: 'The Black Shores' },
    ]);
  });

  it('accepts a pipe as the region separator too', () => {
    expect(parseChapterLocations('Huanglong | Xuanfang')).toEqual([{ region: 'Huanglong', place: 'Xuanfang' }]);
  });

  it('ignores stray whitespace and empty parts', () => {
    expect(parseChapterLocations('  Rinascita ,, The Black Shores , ')).toEqual([
      { place: 'Rinascita' },
      { place: 'The Black Shores' },
    ]);
  });

  it('returns no locations when the field is missing', () => {
    expect(parseChapterLocations(undefined)).toEqual([]);
    expect(parseChapterLocations('')).toEqual([]);
  });
});

describe('locationLabel', () => {
  it('spells the region out before the place', () => {
    expect(locationLabel({ region: 'Huanglong', place: 'Jinzhou' })).toBe('Huanglong, Jinzhou');
    expect(locationLabel({ place: 'Roya Frostlands' })).toBe('Roya Frostlands');
  });
});
