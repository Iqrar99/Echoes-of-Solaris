import { describe, expect, it } from 'vitest';

import { initialMode, minutesLabel, rateLabel, skipTarget } from '@/lib/audio-mode';

describe('initialMode', () => {
  it('keeps the stored mode when it has audio', () => {
    expect(initialMode('detail', ['summary', 'detail'])).toBe('detail');
  });

  it('falls back to the first available mode', () => {
    expect(initialMode(null, ['summary', 'detail'])).toBe('summary');
    expect(initialMode('detail', ['summary'])).toBe('summary');
    expect(initialMode('summary', ['detail'])).toBe('detail');
    expect(initialMode('bogus', ['summary'])).toBe('summary');
  });

  it('returns undefined without audio', () => {
    expect(initialMode('summary', [])).toBeUndefined();
  });
});

describe('labels', () => {
  it('rounds minutes and never shows zero', () => {
    expect(minutesLabel(252)).toBe('4 menit');
    expect(minutesLabel(876)).toBe('15 menit');
    expect(minutesLabel(10)).toBe('1 menit');
  });

  it('uses a decimal comma for speeds', () => {
    expect(rateLabel(1)).toBe('1×');
    expect(rateLabel(1.25)).toBe('1,25×');
  });
});

describe('skipTarget', () => {
  it('moves by the given seconds and stays inside the audio', () => {
    expect(skipTarget(30, 99, 10)).toBe(40);
    expect(skipTarget(30, 99, -10)).toBe(20);
    expect(skipTarget(4, 99, -10)).toBe(0);
    expect(skipTarget(95, 99, 10)).toBe(99);
  });
});
