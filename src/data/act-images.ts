import type { ImageMetadata } from 'astro';

/**
 * In-game Act pictures for the Main Story index. A file is matched by its path alone,
 * `src/assets/images/main-story/<chapter>/<act-file>.webp` (or `.avif`), so adding one needs no frontmatter; an Act
 * without a file simply shows no picture. `tests/unit/act-images.test.ts` catches a name that matches no Act.
 */
const files = import.meta.glob<{ default: ImageMetadata }>('/src/assets/images/main-story/*/*.{avif,webp,png,jpg}', {
  eager: true,
});

const byActId = new Map(
  Object.entries(files).map(([path, file]) => [
    path.replace('/src/assets/images/main-story/', '').replace(/\.\w+$/, ''),
    file.default,
  ]),
);

/** `actId` is the collection id, e.g. `chapter-01/act-01`. */
export function actImage(actId: string): ImageMetadata | undefined {
  return byActId.get(actId);
}
