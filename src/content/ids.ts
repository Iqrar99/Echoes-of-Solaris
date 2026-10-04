interface GenerateIdOptions {
  entry: string;
  data: Record<string, unknown>;
}

/**
 * Builds glob-loader `generateId` functions that derive the entry id from the
 * file path and require the frontmatter `slug` to match it. Because paths are
 * unique on disk, this makes duplicate slugs and slug/filename drift fail the
 * build instead of silently producing broken URLs (spec §48).
 *
 * - `file`:   `content/characters/jiyan.mdx`            → id `jiyan`
 * - `nested`: `content/main-story/chapter-01/act-02.mdx` → id `chapter-01/act-02` (slug `act-02`)
 * - `folder`: `content/main-story/chapter-01/chapter.yaml` → id `chapter-01`
 */
export function slugId(mode: 'file' | 'nested' | 'folder') {
  return ({ entry, data }: GenerateIdOptions): string => {
    const withoutExtension = entry.replace(/\.[^/.]+$/, '');
    const segments = withoutExtension.split('/');
    const slugSegment = mode === 'folder' ? segments.at(-2) : segments.at(-1);
    const id = mode === 'nested' ? withoutExtension : slugSegment;

    if (!slugSegment || !id) {
      throw new Error(`Tidak dapat menentukan id dari path konten "${entry}"`);
    }
    if (data['slug'] !== slugSegment) {
      throw new Error(
        `Slug "${String(data['slug'])}" di "${entry}" harus sama dengan nama ${mode === 'folder' ? 'folder' : 'berkas'} "${slugSegment}"`,
      );
    }
    return id;
  };
}
