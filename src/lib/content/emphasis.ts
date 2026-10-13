/**
 * Frontmatter text such as `introduction` is plain text, not Markdown. The one
 * piece of Markdown it supports is `*italic*`, used for in-game terms
 * (`*Reverberation*`). An unpaired asterisk stays literal.
 */

export interface TextPart {
  text: string;
  italic: boolean;
}

const ITALIC = /\*([^*\n]+)\*/g;

/** Splits `text` into plain and italic runs, in order. */
export function emphasisParts(text: string): TextPart[] {
  const parts: TextPart[] = [];
  let last = 0;
  for (const match of text.matchAll(ITALIC)) {
    if (match.index > last) parts.push({ text: text.slice(last, match.index), italic: false });
    parts.push({ text: match[1] ?? '', italic: true });
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last), italic: false });
  return parts;
}

/** The same text with italic markers removed, for meta descriptions and other plain-text uses. */
export function stripEmphasis(text: string): string {
  return text.replace(ITALIC, '$1');
}
