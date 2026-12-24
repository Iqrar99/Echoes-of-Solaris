import { describe, expect, it } from 'vitest';

import { parseAudioPositions, withAudioPosition } from '@/lib/progress/audio-position';

describe('parseAudioPositions', () => {
  it('keeps valid entries and drops the rest', () => {
    expect(parseAudioPositions('{"/audio/a.m4a":42,"b":"7","c":-1,"d":null}')).toEqual({ '/audio/a.m4a': 42 });
  });

  it('treats a missing or broken record as empty', () => {
    for (const raw of [null, '', 'nope', '[1,2]', 'null', '3']) expect(parseAudioPositions(raw)).toEqual({});
  });
});

describe('withAudioPosition', () => {
  it('stores whole seconds and moves the entry to the end', () => {
    expect(Object.entries(withAudioPosition({ a: 10, b: 20 }, 'a', 33.7, 99))).toEqual([
      ['b', 20],
      ['a', 33],
    ]);
  });

  it('forgets an audio near its start or end', () => {
    expect(withAudioPosition({ a: 10 }, 'a', 2, 99)).toEqual({});
    expect(withAudioPosition({ a: 10 }, 'a', 97, 99)).toEqual({});
  });

  it('drops the oldest entries past the limit', () => {
    let positions = {};
    for (let index = 0; index < 35; index += 1) positions = withAudioPosition(positions, `k${index}`, 50, 99);
    expect(Object.keys(positions)).toHaveLength(30);
    expect(positions).not.toHaveProperty('k4');
  });
});
