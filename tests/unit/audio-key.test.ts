import { describe, expect, it } from 'vitest';

import { audioKey } from '@/lib/audio-key';

describe('audioKey', () => {
  it('maps /audio/<key> to the R2 object key', () => {
    expect(audioKey('/audio/phrolova_summary.m4a')).toBe('phrolova_summary.m4a');
    expect(audioKey('/audio/characters/jiyan.m4a')).toBe('characters/jiyan.m4a');
  });

  it('rejects other formats, traversal and odd paths', () => {
    expect(audioKey('/audio/notes.txt')).toBeUndefined();
    expect(audioKey('/audio/../secret.m4a')).toBeUndefined();
    expect(audioKey('/audio/%2e%2e/secret.m4a')).toBeUndefined();
    expect(audioKey('/audio//a.m4a')).toBeUndefined();
    expect(audioKey('/audio/%E0%A4%A.m4a')).toBeUndefined();
    expect(audioKey('/other/a.m4a')).toBeUndefined();
  });
});
