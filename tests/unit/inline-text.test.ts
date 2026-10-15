import { describe, expect, it } from 'vitest';

import { inlineParts, plainText } from '@/lib/content/inline-text';

describe('inlineParts', () => {
  it('splits plain and italic runs', () => {
    expect(inlineParts('Di tengah riak *Reverberation*, sebuah *Echo*.')).toEqual([
      { text: 'Di tengah riak ', italic: false },
      { text: 'Reverberation', italic: true },
      { text: ', sebuah ', italic: false },
      { text: 'Echo', italic: true },
      { text: '.', italic: false },
    ]);
  });

  it('keeps unpaired asterisks and multiline breaks literal', () => {
    expect(inlineParts('5 * 3 = 15')).toEqual([{ text: '5 * 3 = 15', italic: false }]);
    expect(inlineParts('*a\nb*')).toEqual([{ text: '*a\nb*', italic: false }]);
  });

  it('reads annotations, with italics inside the base', () => {
    expect(inlineParts('sosok [*Sentinel*]^( Oracle Engine ) itu')).toEqual([
      { text: 'sosok ', italic: false },
      { base: [{ text: 'Sentinel', italic: true }], annotation: 'Oracle Engine' },
      { text: ' itu', italic: false },
    ]);
  });

  it('leaves brackets without an annotation alone', () => {
    expect(inlineParts('[catatan] ^(bukan)')).toEqual([{ text: '[catatan] ^(bukan)', italic: false }]);
  });
});

describe('plainText', () => {
  it('drops italic markers and spells annotations out in parentheses', () => {
    expect(plainText('riak *Reverberation*, [*Sentinel*]^(Oracle Engine), 5 * 3')).toBe(
      'riak Reverberation, Sentinel (Oracle Engine), 5 * 3',
    );
  });
});
