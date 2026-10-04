import { describe, expect, it } from 'vitest';

import { featuresCharacter, linkableCharacters } from '@/lib/content/related';

describe('featuresCharacter', () => {
  it('matches a Companion Quest main character', () => {
    expect(featuresCharacter({ character: 'jiyan', relatedCharacters: [] }, 'jiyan')).toBe(true);
  });

  it('matches a related character', () => {
    expect(featuresCharacter({ relatedCharacters: ['mortefi', 'jiyan'] }, 'jiyan')).toBe(true);
  });

  it('ignores entries that do not name the character', () => {
    expect(featuresCharacter({ character: 'mortefi', relatedCharacters: ['yangyang'] }, 'jiyan')).toBe(false);
  });
});

describe('linkableCharacters', () => {
  const visible = new Set(['jiyan', 'mortefi', 'yangyang']);

  it('keeps visible slugs in their written order', () => {
    expect(linkableCharacters(['yangyang', 'mortefi'], 'jiyan', visible)).toEqual(['yangyang', 'mortefi']);
  });

  it('drops hidden characters, duplicates and self-links', () => {
    expect(linkableCharacters(['mortefi', 'draft-only', 'jiyan', 'mortefi'], 'jiyan', visible)).toEqual(['mortefi']);
  });
});
