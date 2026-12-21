import type { ImageMetadata } from 'astro';

/**
 * Resonator covers live in `src/assets/images/resonators/` so astro:assets can build a srcset for them, while
 * frontmatter keeps the public-style path (`cover: /images/resonators/<slug>-cover.webp`). This map resolves that
 * path to the imported image; an https URL or a path with no file under `src/assets` returns undefined.
 */
const files = import.meta.glob<{ default: ImageMetadata }>('/src/assets/images/resonators/*-cover.webp', {
  eager: true,
});

export function coverAsset(src: string | undefined): ImageMetadata | undefined {
  return src?.startsWith('/') ? files[`/src/assets${src}`]?.default : undefined;
}
