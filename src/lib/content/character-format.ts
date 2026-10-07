/**
 * Body format shared by every character story, modelled on content/characters/jiyan.mdx.
 * The copyable skeleton is templates/character.mdx; tests/unit/character-format.test.ts
 * runs this check over every character file so a malformed entry fails CI.
 */

export interface CharacterMeta {
  name: string;
  status: string;
  introduction?: string | undefined;
}

/** `line` is 1-based within the body; 0 means the frontmatter. */
export interface FormatIssue {
  line: number;
  message: string;
}

const SECTIONS = ['Nama Kemampuan', 'Laporan Pemeriksaan', 'Barang Favorit', 'Kisah Karakter', 'Voice Lines'];
const NOTE = 'Catatan Penerjemah';
const OPTIONAL_SECTIONS = ['Glosarium', NOTE];
const ORDER = [...SECTIONS, ...OPTIONAL_SECTIONS];
const STORIES = 'Kisah Karakter';
const VOICE = 'Voice Lines';
const OPINIONS = 'Pendapat tentang Orang Lain';
const PLACEHOLDERS = [/Contoh entri/, /Ganti dengan/, /\bTODO\b/];

interface Line {
  text: string;
  line: number;
}

interface Block {
  level: number;
  title: string;
  line: number;
  /** Non-blank lines directly under this heading, before the next heading. */
  lines: Line[];
  tables: { header: string[]; line: number }[];
}

const cells = (row: string) =>
  row
    .trim()
    .replace(/^\|/, '')
    .replace(/(?<!\\)\|$/, '')
    .split(/(?<!\\)\|/)
    .map((cell) => cell.trim());

const tableLabel = (header: string[]) => `| ${header.join(' | ')} |`;

export function checkCharacterBody(body: string, meta: CharacterMeta): FormatIssue[] {
  const issues: FormatIssue[] = [];
  const blocks: Block[] = [];
  let current: Block | undefined;
  let fence: string | undefined;
  let tableRows: Line[] = [];

  const closeTable = () => {
    const [head, separator, ...rows] = tableRows;
    tableRows = [];
    if (!head) return;
    const header = cells(head.text);
    if (!separator || !/^\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?$/.test(separator.text.trim())) {
      issues.push({ line: head.line, message: 'baris kedua tabel harus pemisah header, misalnya "|---|---|"' });
    }
    for (const row of rows) {
      if (cells(row.text).length !== header.length) {
        issues.push({ line: row.line, message: `jumlah kolom baris tabel harus ${header.length}, sama dengan header` });
      }
    }
    current?.tables.push({ header, line: head.line });
  };

  body.split(/\r?\n/).forEach((raw, index) => {
    const line = index + 1;
    const text = raw.trimEnd();
    const fenceMark = /^\s*(```|~~~)/.exec(text)?.[1];
    if (fence || fenceMark) {
      if (fenceMark && (!fence || fenceMark === fence)) fence = fence ? undefined : fenceMark;
      current?.lines.push({ text, line });
      return;
    }

    // Images (e.g. favourite items) follow the asset rule: root-relative under public/ or an https URL (R2).
    for (const [, src = ''] of text.matchAll(/!\[[^\]]*\]\(\s*([^)\s]+)/g)) {
      if (!src.startsWith('/') && !src.startsWith('https://')) {
        issues.push({ line, message: `gambar "${src}" harus berupa path "/images/..." atau URL https://` });
      }
    }

    if (text.trimStart().startsWith('|')) {
      tableRows.push({ text, line });
      current?.lines.push({ text, line });
      return;
    }
    closeTable();

    const heading = /^(#{1,6})\s+(.+?)\s*#*$/.exec(text);
    if (heading?.[1] && heading[2]) {
      const level = heading[1].length;
      if (level === 1) {
        issues.push({ line, message: 'heading "#" (h1) tidak boleh dipakai; judul halaman sudah h1, pakai "##"' });
      } else if (level > 3) {
        issues.push({ line, message: 'heading paling dalam adalah "###"' });
      } else if (level === 3 && !blocks.some((block) => block.level === 2)) {
        issues.push({ line, message: '"###" harus berada di bawah sebuah bagian "##"' });
      }
      current = { level, title: heading[2], line, lines: [], tables: [] };
      blocks.push(current);
      return;
    }

    if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(text)) {
      issues.push({ line, message: 'garis pemisah "---" tidak dipakai; heading sudah memisahkan bagian' });
      return;
    }
    if (/<\/?[A-Za-z][^>]*>/.test(text.replace(/`[^`]*`/g, ''))) {
      issues.push({ line, message: 'HTML mentah tidak dipakai di cerita Resonator (spec §53)' });
    }
    if (text.trim() !== '') current?.lines.push({ text, line });
  });
  closeTable();

  // Sections: known titles, no duplicates, canonical order, required ones present.
  const sections = blocks.filter((block) => block.level === 2);
  const seen = new Set<string>();
  let lastIndex = -1;
  for (const block of sections) {
    const index = ORDER.indexOf(block.title);
    if (index === -1) {
      issues.push({
        line: block.line,
        message: `bagian "${block.title}" tidak dikenal; yang boleh: ${ORDER.join(', ')}`,
      });
      continue;
    }
    if (seen.has(block.title)) {
      issues.push({ line: block.line, message: `bagian "${block.title}" muncul lebih dari sekali` });
      continue;
    }
    seen.add(block.title);
    if (index < lastIndex) {
      issues.push({
        line: block.line,
        message: `bagian "${block.title}" salah urutan; urutannya: ${ORDER.join(', ')}`,
      });
    }
    lastIndex = Math.max(lastIndex, index);
  }
  for (const title of SECTIONS) {
    if (!seen.has(title)) issues.push({ line: 1, message: `bagian wajib "${title}" belum ada` });
  }

  // Sub-headings and emptiness, per section.
  for (const block of sections) {
    const after = blocks.slice(blocks.indexOf(block) + 1);
    const end = after.findIndex((child) => child.level <= 2);
    const subs = (end === -1 ? after : after.slice(0, end)).filter((child) => child.level === 3);

    if (block.title !== STORIES && block.lines.length === 0) {
      issues.push({ line: block.line, message: `bagian "${block.title}" masih kosong` });
    }
    if (block.title === STORIES && subs.length === 0) {
      issues.push({ line: block.line, message: `bagian "${STORIES}" butuh minimal satu kisah "###"` });
    }
    if (block.title === VOICE && !subs.some((sub) => sub.title === OPINIONS)) {
      issues.push({ line: block.line, message: `bagian "${VOICE}" butuh "### ${OPINIONS}"` });
    }
    for (const sub of subs) {
      if (block.title !== STORIES && block.title !== VOICE) {
        issues.push({ line: sub.line, message: `"###" hanya boleh di bawah "${STORIES}" dan "${VOICE}"` });
      } else if (block.title === VOICE && sub.title !== OPINIONS) {
        issues.push({ line: sub.line, message: `di bawah "${VOICE}" hanya boleh "### ${OPINIONS}"` });
      }
      if (sub.lines.length === 0) issues.push({ line: sub.line, message: `bagian "${sub.title}" masih kosong` });
    }
  }

  // Each table-bearing block needs its table with the exact header.
  const expectTable = (title: string, level: number, header: string[]) => {
    const block = blocks.find((candidate) => candidate.level === level && candidate.title === title);
    if (!block) return;
    const table = block.tables[0];
    if (!table) {
      issues.push({ line: block.line, message: `bagian "${title}" butuh tabel dengan header "${tableLabel(header)}"` });
    } else if (table.header.join('|') !== header.join('|')) {
      issues.push({ line: table.line, message: `header tabel "${title}" harus "${tableLabel(header)}"` });
    }
  };
  expectTable('Barang Favorit', 2, ['Nama Barang', 'Narasi']);
  expectTable(OPINIONS, 3, ['Nama', `Pendapat ${meta.name}`]);
  expectTable('Glosarium', 2, ['Istilah', 'Keterangan']);

  // Drafts may still hold template guidance; published entries may not.
  if (meta.status === 'published') {
    const intro = meta.introduction?.trim() ?? '';
    if (intro === '' || PLACEHOLDERS.some((pattern) => pattern.test(intro))) {
      issues.push({ line: 0, message: '"introduction" masih kosong atau berisi teks placeholder' });
    }
    body.split(/\r?\n/).forEach((text, index) => {
      if (PLACEHOLDERS.some((pattern) => pattern.test(text))) {
        issues.push({ line: index + 1, message: 'masih ada teks placeholder dari template' });
      }
    });
  }

  return issues.sort((a, b) => a.line - b.line);
}

/**
 * The one-line ability name under "## Nama Kemampuan", without its emphasis markers, so the
 * Resonator page can lift it into the header. Undefined while the section is missing, empty or
 * still holds template text.
 */
export function abilityName(body: string): string | undefined {
  const lines = body.split(/\r?\n/);
  const start = lines.findIndex((line) => line.trim() === `## ${SECTIONS[0]}`);
  if (start === -1) return undefined;
  for (const raw of lines.slice(start + 1)) {
    const text = raw.trim();
    if (text.startsWith('#')) return undefined;
    if (text === '') continue;
    const name = text.replace(/^([_*]+)(.+)\1$/, '$2').trim();
    return name === '' || PLACEHOLDERS.some((pattern) => pattern.test(name)) ? undefined : name;
  }
  return undefined;
}

/**
 * The Markdown under "## Catatan Penerjemah", the optional last section, so the Resonator page can
 * render it in its own block below the story. Undefined while the section is missing or empty.
 */
export function translatorNote(body: string): string | undefined {
  const lines = body.split(/\r?\n/);
  const start = lines.findIndex((line) => line.trim() === `## ${NOTE}`);
  if (start === -1) return undefined;
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => /^##\s/.test(line));
  const note = (end === -1 ? rest : rest.slice(0, end)).join('\n').trim();
  return note === '' ? undefined : note;
}
