import { describe, expect, it } from 'vitest';

import {
  formatClock,
  parseDuration,
  readingMinutes,
  selectOnAir,
  sortByLastUpdated,
  waveformBars,
} from '@/lib/content/feed';

describe('parseDuration', () => {
  it('parses m:ss and h:mm:ss', () => {
    expect(parseDuration('12:05')).toBe(725);
    expect(parseDuration('1:02:09')).toBe(3729);
  });

  it('rejects malformed values', () => {
    expect(() => parseDuration('12')).toThrow();
    expect(() => parseDuration('a:10')).toThrow();
  });
});

describe('formatClock', () => {
  it('formats minutes and hours', () => {
    expect(formatClock(725)).toBe('12:05');
    expect(formatClock(3729)).toBe('1:02:09');
    expect(formatClock(-3)).toBe('0:00');
  });
});

describe('readingMinutes', () => {
  it('rounds to whole minutes with a one-minute floor', () => {
    expect(readingMinutes('')).toBe(1);
    expect(readingMinutes('kata '.repeat(1000))).toBe(5);
  });
});

describe('waveformBars', () => {
  it('is deterministic per seed and bounded', () => {
    const bars = waveformBars('chapter-01/act-01', 48);
    expect(bars).toHaveLength(48);
    expect(waveformBars('chapter-01/act-01', 48)).toEqual(bars);
    expect(waveformBars('jiyan', 48)).not.toEqual(bars);
    expect(bars.every((bar) => bar >= 0.12 && bar <= 1)).toBe(true);
  });
});

describe('schedule selection', () => {
  const day = (date: string) => new Date(`${date}T00:00:00Z`);
  const items = [
    { id: 'b', lastUpdated: day('2026-10-01'), audio: '/a.m4a' },
    { id: 'c', lastUpdated: day('2026-10-03') },
    { id: 'a', lastUpdated: day('2026-10-01') },
  ];

  it('sorts newest first with a stable tie-break', () => {
    expect(sortByLastUpdated(items).map((item) => item.id)).toEqual(['c', 'a', 'b']);
  });

  it('puts the newest entry with audio on air', () => {
    expect(selectOnAir(items)?.id).toBe('b');
  });

  it('falls back to the newest entry when nothing has audio', () => {
    expect(selectOnAir(items.filter((item) => !item.audio))?.id).toBe('c');
    expect(selectOnAir([])).toBeUndefined();
  });
});
