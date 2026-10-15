/**
 * Inline syntax shared by frontmatter text (`introduction`, an Act's `title`) and story bodies:
 *
 * - `*italic*` for in-game terms (`*Reverberation*`).
 * - `[base]^(annotation)` for a small note shown above a word, rendered as `<ruby>`
 *   (`[*Sentinel*]^(Oracle Engine)`). The base may itself contain italics.
 *
 * Frontmatter is plain text otherwise; anything that does not match stays literal.
 */

export interface TextRun {
  text: string;
  italic: boolean;
}

export type InlinePart = TextRun | { base: TextRun[]; annotation: string };

/** Matches `[base]^(annotation)`; the base and annotation stay on one line and cannot nest brackets. */
export const ANNOTATION = /\[([^[\]\n]+)\]\^\(([^()\n]+)\)/g;
const ITALIC = /\*([^*\n]+)\*/g;

function italicRuns(text: string): TextRun[] {
  const runs: TextRun[] = [];
  let last = 0;
  for (const match of text.matchAll(ITALIC)) {
    if (match.index > last) runs.push({ text: text.slice(last, match.index), italic: false });
    runs.push({ text: match[1] ?? '', italic: true });
    last = match.index + match[0].length;
  }
  if (last < text.length) runs.push({ text: text.slice(last), italic: false });
  return runs;
}

/** Splits `text` into plain, italic and annotated runs, in order. */
export function inlineParts(text: string): InlinePart[] {
  const parts: InlinePart[] = [];
  let last = 0;
  for (const match of text.matchAll(ANNOTATION)) {
    parts.push(...italicRuns(text.slice(last, match.index)));
    parts.push({ base: italicRuns(match[1] ?? ''), annotation: (match[2] ?? '').trim() });
    last = match.index + match[0].length;
  }
  parts.push(...italicRuns(text.slice(last)));
  return parts;
}

/** Plain text for titles, meta descriptions and search: `[*Sentinel*]^(Oracle Engine)` gives `Sentinel (Oracle Engine)`. */
export function plainText(text: string): string {
  return text
    .replace(ANNOTATION, (_, base: string, annotation: string) => `${base} (${annotation.trim()})`)
    .replace(ITALIC, '$1');
}
