/**
 * Turns `[base]^(annotation)` in rendered Markdown into `<ruby>` (see `inline-text.ts` for the syntax).
 *
 * Markdown parses `[*Sentinel*]^(Oracle Engine)` as plain text around an `<em>`, so the match runs over an
 * element's direct children: every non-text child stands in as one placeholder character while the
 * pattern is matched, then is put back unchanged inside or outside the new `<ruby>`.
 *
 * Headings get their `id` here, slugged from the base words only ("Menghadap Sentinel"), because Astro's
 * own heading ids would read the annotation too. The base words also go to `headingText`, so a table of
 * contents can list the heading without its annotation.
 */
import Slugger from 'github-slugger';
import type { Element, ElementContent } from 'hast';

// Relative import: astro.config.ts loads this file before the `@/` alias exists.
import { ANNOTATION } from './inline-text';

/** Private-use characters stand in for non-text children; story text never contains them. */
const PLACEHOLDER_BASE = 0xe000;
const PLACEHOLDER = /[\ue000-\uf8ff]/u;

const element = (tagName: string, children: ElementContent[]): Element => ({
  type: 'element',
  tagName,
  properties: {},
  children,
});

/** The new children with annotations applied, or `undefined` when there is nothing to change. */
export function annotateChildren(children: readonly ElementContent[]): ElementContent[] | undefined {
  if (!children.some((child) => child.type === 'text' && child.value.includes(']^('))) return undefined;

  const others: ElementContent[] = [];
  const flat = children
    .map((child) => {
      if (child.type === 'text' && !PLACEHOLDER.test(child.value)) return child.value;
      others.push(child);
      return String.fromCharCode(PLACEHOLDER_BASE + others.length - 1);
    })
    .join('');

  // Rebuilds nodes from a slice of `flat`, putting the stand-ins back.
  const restore = (slice: string): ElementContent[] =>
    slice
      .split(/([\ue000-\uf8ff])/u)
      .filter((piece) => piece !== '')
      .map((piece) =>
        PLACEHOLDER.test(piece)
          ? (others[piece.charCodeAt(0) - PLACEHOLDER_BASE] as ElementContent)
          : { type: 'text', value: piece },
      );

  const result: ElementContent[] = [];
  let last = 0;
  let found = false;
  for (const match of flat.matchAll(ANNOTATION)) {
    found = true;
    result.push(...restore(flat.slice(last, match.index)));
    result.push(
      element('ruby', [
        ...restore(match[1] ?? ''),
        element('rp', [{ type: 'text', value: '(' }]),
        element('rt', [{ type: 'text', value: (match[2] ?? '').trim() }]),
        element('rp', [{ type: 'text', value: ')' }]),
      ]),
    );
    last = match.index + match[0].length;
  }
  if (!found) return undefined;
  result.push(...restore(flat.slice(last)));
  return result;
}

/** Text of `nodes` without annotations: what a reader sees on the base line. */
export function baseText(nodes: readonly ElementContent[]): string {
  return nodes
    .map((node) => {
      if (node.type === 'text') return node.value;
      if (node.type !== 'element' || node.tagName === 'rt' || node.tagName === 'rp') return '';
      return baseText(node.children);
    })
    .join('');
}

const HEADING = /^h[1-6]$/;

/**
 * Sätteri hast plugin (factory, so each document gets its own slugger). It runs before Astro's
 * heading-id step, which keeps any `id` already set.
 */
export function annotationsPlugin() {
  const slugger = new Slugger();
  return {
    name: 'annotations',
    element: {
      filter: ['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'li', 'td', 'th', 'em', 'strong'],
      visit(node: Element, ctx: { data: { astro?: { frontmatter: Record<string, unknown> } } }) {
        const children = annotateChildren(node.children);
        if (!HEADING.test(node.tagName)) return children ? { ...node, children } : undefined;

        const text = baseText(children ?? node.children);
        const id = typeof node.properties['id'] === 'string' ? node.properties['id'] : slugger.slug(text);
        if (children) {
          const frontmatter = ctx.data.astro?.frontmatter;
          if (frontmatter) frontmatter['headingText'] = { ...(frontmatter['headingText'] ?? {}), [id]: text };
        }
        return { ...node, properties: { ...node.properties, id }, children: children ?? node.children };
      },
    },
  };
}

/** Astro's `headings` with annotated ones listed by their base words, as recorded by `annotationsPlugin`. */
export function withBaseText<T extends { slug: string; text: string }>(
  headings: readonly T[],
  frontmatter: Record<string, unknown>,
): T[] {
  const texts = (frontmatter['headingText'] ?? {}) as Record<string, string>;
  return headings.map((heading) => ({ ...heading, text: texts[heading.slug] ?? heading.text }));
}
