import type { ElementContent } from 'hast';
import { describe, expect, it } from 'vitest';

import { annotateChildren, annotationsPlugin, baseText, withBaseText } from '@/lib/content/annotations';

const text = (value: string): ElementContent => ({ type: 'text', value });
const el = (tagName: string, children: ElementContent[]): ElementContent => ({
  type: 'element',
  tagName,
  properties: {},
  children,
});
const ruby = (base: ElementContent[], annotation: string) =>
  el('ruby', [...base, el('rp', [text('(')]), el('rt', [text(annotation)]), el('rp', [text(')')])]);

describe('annotateChildren', () => {
  it('wraps an italic base split across text nodes', () => {
    const children = [text('sosok ['), el('em', [text('Sentinel')]), text(']^(Oracle Engine) itu')];
    expect(annotateChildren(children)).toEqual([
      text('sosok '),
      ruby([el('em', [text('Sentinel')])], 'Oracle Engine'),
      text(' itu'),
    ]);
  });

  it('handles several annotations in one text node', () => {
    expect(annotateChildren([text('[A]^(a) dan [B]^( b )')])).toEqual([
      ruby([text('A')], 'a'),
      text(' dan '),
      ruby([text('B')], 'b'),
    ]);
  });

  it('leaves text without annotations untouched', () => {
    expect(annotateChildren([text('[catatan] biasa'), el('em', [text('x')])])).toBeUndefined();
    expect(annotateChildren([text('[a]^(b')])).toBeUndefined();
  });
});

describe('baseText', () => {
  it('skips the annotation', () => {
    expect(baseText([text('Menghadap '), ruby([el('em', [text('Sentinel')])], 'Oracle Engine')])).toBe(
      'Menghadap Sentinel',
    );
  });
});

describe('annotationsPlugin', () => {
  it('slugs headings by their base words and records them', () => {
    const plugin = annotationsPlugin();
    const frontmatter: Record<string, unknown> = {};
    const ctx = { data: { astro: { frontmatter } } };
    const heading = (children: ElementContent[]) => ({
      type: 'element' as const,
      tagName: 'h3',
      properties: {},
      children,
    });

    const first = plugin.element.visit(heading([text('Menghadap [Sentinel]^(Oracle Engine)')]), ctx);
    const second = plugin.element.visit(heading([text('Menghadap Sentinel')]), ctx);
    expect(first?.properties['id']).toBe('menghadap-sentinel');
    expect(second?.properties['id']).toBe('menghadap-sentinel-1');
    expect(frontmatter['headingText']).toEqual({ 'menghadap-sentinel': 'Menghadap Sentinel' });

    expect(
      withBaseText(
        [
          { slug: 'menghadap-sentinel', text: 'Menghadap Sentinel(Oracle Engine)' },
          { slug: 'menghadap-sentinel-1', text: 'Menghadap Sentinel' },
        ],
        frontmatter,
      ).map((h) => h.text),
    ).toEqual(['Menghadap Sentinel', 'Menghadap Sentinel']);
  });
});
