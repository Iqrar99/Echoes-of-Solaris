import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

import { describe, expect, it } from 'vitest';
import { parse as parseYaml } from 'yaml';

import { abilityName, checkCharacterBody, translatorNote, type CharacterMeta } from '@/lib/content/character-format';

const root = process.cwd();
const TEMPLATE = join(root, 'templates', 'character.mdx');

/** Splits an MDX file into its parsed frontmatter and its body, keeping the body's file line offset. */
function parse(source: string) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(source);
  const data = (parseYaml(match?.[1] ?? '') ?? {}) as Record<string, unknown>;
  const text = (value: unknown) => (typeof value === 'string' ? value : undefined);
  const meta: CharacterMeta = {
    name: text(data['name']) ?? '',
    status: text(data['status']) ?? '',
    introduction: text(data['introduction']),
  };
  const offset = match ? match[0].split(/\r?\n/).length - 1 : 0;
  return { meta, body: match ? source.slice(match[0].length) : source, offset };
}

function report(file: string) {
  const { meta, body, offset } = parse(readFileSync(file, 'utf8'));
  return checkCharacterBody(body, meta).map(
    ({ line, message }) => `${relative(root, file)}:${line === 0 ? 'frontmatter' : line + offset} ${message}`,
  );
}

const draft: CharacterMeta = { name: 'Jiyan', status: 'draft' };

const valid = `## Nama Kemampuan

Windborne Rider

## Laporan Pemeriksaan

Isi laporan.

## Barang Favorit

| Nama Barang | Narasi |
|---|---|
| *Medicine Box* | Hadiah dari ibunya. |

## Kisah Karakter

### Tekad yang Tak Tergoyahkan

Isi kisah.

## Voice Lines

Ringkasan ucapan.

### Pendapat tentang Orang Lain

| Nama | Pendapat Jiyan |
|---|---|
| Mortefi | Mudah diajak bicara. |

## Glosarium

| Istilah | Keterangan |
|---|---|
| *Forte* | Istilah kekuatan |
`;

const messages = (body: string, meta: CharacterMeta = draft) => checkCharacterBody(body, meta).map((i) => i.message);

describe('checkCharacterBody', () => {
  it('accepts the canonical shape, with or without Glosarium', () => {
    expect(checkCharacterBody(valid, draft)).toEqual([]);
    expect(checkCharacterBody(valid.slice(0, valid.indexOf('## Glosarium')), draft)).toEqual([]);
  });

  it('rejects h1, separators, deep headings and raw HTML', () => {
    const body = valid
      .replace('## Nama Kemampuan', '# Nama Kemampuan\n\n## Nama Kemampuan')
      .replace('Isi laporan.', 'Isi laporan.\n\n---\n\n<div>x</div>')
      .replace('Isi kisah.', 'Isi kisah.\n\n#### Terlalu dalam\n\nTeks.');
    const found = checkCharacterBody(body, draft);
    expect(found.map((i) => i.message)).toEqual(
      expect.arrayContaining([
        expect.stringContaining('(h1)'),
        expect.stringContaining('garis pemisah'),
        expect.stringContaining('HTML mentah'),
        expect.stringContaining('paling dalam'),
      ]),
    );
    expect(found[0]?.line).toBe(1);
  });

  it('accepts item images with root-relative or https paths only', () => {
    const withImage = (src: string) => valid.replace('| *Medicine Box* |', `| ![](${src}) *Medicine Box* |`);
    expect(messages(withImage('/images/items/medicine-box.webp'))).toEqual([]);
    expect(messages(withImage('https://media.example.com/medicine-box.webp'))).toEqual([]);
    expect(messages(withImage('images/medicine-box.webp'))).toEqual([
      'gambar "images/medicine-box.webp" harus berupa path "/images/..." atau URL https://',
    ]);
  });

  it('reports missing, unknown, duplicate and out-of-order sections', () => {
    expect(messages(valid.replace('## Nama Kemampuan\n\nWindborne Rider\n\n', ''))).toContain(
      'bagian wajib "Nama Kemampuan" belum ada',
    );
    expect(messages(valid.replace('## Laporan Pemeriksaan', '## Laporan'))).toEqual(
      expect.arrayContaining([expect.stringContaining('"Laporan" tidak dikenal')]),
    );
    expect(messages(`${valid}\n## Glosarium\n\nLagi.\n`)).toContain('bagian "Glosarium" muncul lebih dari sekali');

    const swapped = valid
      .replace('## Laporan Pemeriksaan\n\nIsi laporan.\n\n', '')
      .replace('## Kisah Karakter', '## Laporan Pemeriksaan\n\nIsi laporan.\n\n## Kisah Karakter');
    expect(messages(swapped)).toEqual([expect.stringContaining('bagian "Laporan Pemeriksaan" salah urutan')]);
  });

  it('enforces sub-headings and empty sections', () => {
    expect(messages(valid.replace('### Tekad yang Tak Tergoyahkan\n\nIsi kisah.\n\n', ''))).toContain(
      'bagian "Kisah Karakter" butuh minimal satu kisah "###"',
    );
    expect(messages(valid.replace('### Pendapat tentang Orang Lain', '### Pendapat'))).toEqual(
      expect.arrayContaining(['bagian "Voice Lines" butuh "### Pendapat tentang Orang Lain"']),
    );
    expect(messages(valid.replace('Windborne Rider', ''))).toContain('bagian "Nama Kemampuan" masih kosong');
    expect(messages(valid.replace('Isi kisah.', ''))).toContain('bagian "Tekad yang Tak Tergoyahkan" masih kosong');
    expect(messages(valid.replace('Isi laporan.', 'Isi laporan.\n\n### Sub\n\nTeks.'))).toContain(
      '"###" hanya boleh di bawah "Kisah Karakter" dan "Voice Lines"',
    );
  });

  it('checks table headers and column counts', () => {
    expect(messages(valid, { ...draft, name: 'Jinhsi' })).toContain(
      'header tabel "Pendapat tentang Orang Lain" harus "| Nama | Pendapat Jinhsi |"',
    );
    expect(messages(valid.replace('| Nama Barang | Narasi |', '| Barang | Narasi |'))).toContain(
      'header tabel "Barang Favorit" harus "| Nama Barang | Narasi |"',
    );
    expect(messages(valid.replace('| Mortefi | Mudah diajak bicara. |', '| Mortefi |'))).toContain(
      'jumlah kolom baris tabel harus 2, sama dengan header',
    );
  });

  it('flags placeholders only once an entry is published', () => {
    const body = valid.replace('Isi laporan.', 'Ganti dengan laporan.');
    expect(messages(body)).toEqual([]);
    expect(messages(body, { ...draft, status: 'published', introduction: 'Jenderal Jinzhou.' })).toEqual([
      'masih ada teks placeholder dari template',
    ]);
    expect(messages(valid, { ...draft, status: 'published', introduction: 'Contoh entri Resonator.' })).toEqual([
      '"introduction" masih kosong atau berisi teks placeholder',
    ]);
  });
});

describe('abilityName', () => {
  it('reads the line under Nama Kemampuan without emphasis', () => {
    expect(abilityName('## Nama Kemampuan\n\n_Thawborn Renewal_\n\n## Laporan')).toBe('Thawborn Renewal');
    expect(abilityName('## Nama Kemampuan\n\nWindborne Rider\n')).toBe('Windborne Rider');
  });

  it('is undefined for a missing, empty or placeholder section', () => {
    expect(abilityName('## Laporan Pemeriksaan\n\nIsi.')).toBeUndefined();
    expect(abilityName('## Nama Kemampuan\n\n## Laporan Pemeriksaan')).toBeUndefined();
    expect(abilityName('## Nama Kemampuan\n\nGanti dengan nama kemampuan Resonator.')).toBeUndefined();
  });
});

describe('translatorNote', () => {
  it('reads the optional last section, which the format check accepts after Glosarium', () => {
    const body = `${valid}\n## Catatan Penerjemah\n\n- Catatan pertama.\n- Catatan *kedua*.\n`;
    expect(checkCharacterBody(body, draft)).toEqual([]);
    expect(translatorNote(body)).toBe('- Catatan pertama.\n- Catatan *kedua*.');
  });

  it('is undefined for a missing or empty section', () => {
    expect(translatorNote(valid)).toBeUndefined();
    expect(translatorNote(`${valid}\n## Catatan Penerjemah\n`)).toBeUndefined();
  });

  it('must come last', () => {
    const early = valid.replace('## Glosarium', '## Catatan Penerjemah\n\nCatatan.\n\n## Glosarium');
    expect(messages(early)).toEqual([expect.stringContaining('bagian "Glosarium" salah urutan')]);
  });
});

describe('frontmatter parsing', () => {
  it('reads a multiline block-scalar introduction', () => {
    const source =
      '---\nname: Jiyan\nstatus: published\nintroduction: |-\n  Baris pertama.\n  Ganti dengan teks.\n---\n';
    const { meta } = parse(source);
    expect(meta.introduction).toBe('Baris pertama.\nGanti dengan teks.');
    expect(checkCharacterBody(valid, meta).map((i) => i.message)).toEqual([
      '"introduction" masih kosong atau berisi teks placeholder',
    ]);
  });
});

describe('character content files', () => {
  const dir = join(root, 'content', 'characters');
  const files = readdirSync(dir).filter((name) => name.endsWith('.mdx'));

  it.each(files)('%s follows the character format', (name) => {
    expect(report(join(dir, name))).toEqual([]);
  });

  it('keeps the template outside content/ so no collection loads it', () => {
    expect(relative(root, TEMPLATE).startsWith('content')).toBe(false);
    expect(report(TEMPLATE)).toEqual([]);
    expect(parse(readFileSync(TEMPLATE, 'utf8')).meta.status).toBe('draft');
  });
});
