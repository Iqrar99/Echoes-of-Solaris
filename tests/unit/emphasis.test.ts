import { describe, expect, it } from 'vitest';

import { emphasisParts, stripEmphasis } from '@/lib/content/emphasis';

describe('emphasisParts', () => {
  it('splits plain and italic runs', () => {
    expect(emphasisParts('Di tengah riak *Reverberation*, sebuah *Echo*.')).toEqual([
      { text: 'Di tengah riak ', italic: false },
      { text: 'Reverberation', italic: true },
      { text: ', sebuah ', italic: false },
      { text: 'Echo', italic: true },
      { text: '.', italic: false },
    ]);
  });

  it('keeps unpaired asterisks and multiline breaks literal', () => {
    expect(emphasisParts('5 * 3 = 15')).toEqual([{ text: '5 * 3 = 15', italic: false }]);
    expect(emphasisParts('*a\nb*')).toEqual([{ text: '*a\nb*', italic: false }]);
  });
});

describe('stripEmphasis', () => {
  it('removes italic markers only', () => {
    expect(stripEmphasis('riak *Reverberation*, 5 * 3')).toBe('riak Reverberation, 5 * 3');
  });
});
