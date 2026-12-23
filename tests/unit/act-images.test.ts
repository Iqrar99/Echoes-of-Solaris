import { existsSync, globSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

const root = 'src/assets/images/main-story/';
const images = globSync(`${root}**/*.*`).map((path) => path.replaceAll('\\', '/').slice(root.length));
const actIds = images.map((path) => path.replace(/\.\w+$/, ''));

describe('Act pictures', () => {
  it('match an Act file by path', () => {
    expect(actIds.filter((id) => !existsSync(`content/main-story/${id}.mdx`))).toEqual([]);
  });

  it('use a format the index loads', () => {
    expect(images.filter((path) => !/\.(?:avif|webp|png|jpg)$/.test(path))).toEqual([]);
  });

  it('exist once per Act', () => {
    expect(actIds.filter((id, index) => actIds.indexOf(id) !== index)).toEqual([]);
  });
});
