import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

import { describe, expect, it } from 'vitest';

const root = process.cwd();

function files(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return files(path);
    return entry.name.endsWith('.astro') ? [path] : [];
  });
}

// Display utilities that, without a variant, override the browser's `[popover]:not(:popover-open) { display: none }`.
const DISPLAY = /^(block|inline-block|inline|flex|inline-flex|grid|inline-grid|table|contents|flow-root)$/;

/*
 * A closed popover with an author display value stays in the layout at opacity 0: on mobile the table of contents
 * panel sat invisibly over the right half of the page, catching swipes and taps. Show it with `open:` instead.
 */
describe('popover elements', () => {
  for (const path of files(join(root, 'src'))) {
    const source = readFileSync(path, 'utf8');
    for (const tag of source.match(/<[a-z][^<>]*\spopover[\s>=][^<>]*>/g) ?? []) {
      it(`${relative(root, path)} keeps a closed popover display: none`, () => {
        const classes = /\sclass="([^"]*)"/.exec(tag)?.[1]?.split(/\s+/) ?? [];
        expect(classes.filter((name) => DISPLAY.test(name))).toEqual([]);
      });
    }
  }
});
