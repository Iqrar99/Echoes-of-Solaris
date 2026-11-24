import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

import { describe, expect, it } from 'vitest';
import { parseDocument } from 'yaml';

const root = process.cwd();

function files(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return files(path);
    return /\.(mdx|ya?ml)$/.test(entry.name) ? [path] : [];
  });
}

/** Returns the YAML part of a content file: the frontmatter of an MDX file, or the whole YAML file. */
function yamlOf(path: string, source: string) {
  if (!path.endsWith('.mdx')) return source;
  return /^---\r?\n([\s\S]*?)\r?\n---/.exec(source)?.[1] ?? '';
}

// A value such as `name: Yangyang: Xuanling` is invalid YAML and stops the whole build with a terse
// YAMLException. This test names the file and the fix instead.
describe('content frontmatter', () => {
  const sources = [...files(join(root, 'content')), join(root, 'templates', 'character.mdx')];

  it.each(sources.map((path) => [relative(root, path), path]))('%s parses as YAML', (_, path) => {
    const doc = parseDocument(yamlOf(path, readFileSync(path, 'utf8')));
    const errors = doc.errors.map(
      (error) =>
        `${relative(root, path)}:${(error.linePos?.[0].line ?? 0) + (path.endsWith('.mdx') ? 1 : 0)} ${error.code}. ` +
        'Quote values that contain ": " or start with a YAML symbol, e.g. name: "Yangyang: Xuanling".',
    );
    expect(errors).toEqual([]);
  });
});
