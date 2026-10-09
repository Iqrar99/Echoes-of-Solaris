import { describe, expect, it } from 'vitest';

import { formatReadingTotal, toRoman } from '@/lib/format';

describe('toRoman', () => {
  it('converts chapter orders', () => {
    expect([1, 4, 9, 14, 40, 1994].map(toRoman)).toEqual(['I', 'IV', 'IX', 'XIV', 'XL', 'MCMXCIV']);
  });

  it('rejects zero, negatives and fractions', () => {
    expect(() => toRoman(0)).toThrow();
    expect(() => toRoman(-2)).toThrow();
    expect(() => toRoman(1.5)).toThrow();
  });
});

describe('formatReadingTotal', () => {
  it('uses minutes under an hour', () => {
    expect(formatReadingTotal(45)).toBe('45 menit baca');
  });

  it('uses hours with an Indonesian decimal comma from an hour up', () => {
    expect(formatReadingTotal(60)).toBe('±1 jam baca');
    expect(formatReadingTotal(90)).toBe('±1,5 jam baca');
  });
});
