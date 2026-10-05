import { z } from 'astro/zod';

/**
 * Publication status shared by every content type.
 * Drafts stay visible in local development but never reach production pages,
 * navigation, the sitemap or the search index.
 */
export const statusSchema = z.enum(['draft', 'published']);
export type ContentStatus = z.infer<typeof statusSchema>;

const slugSchema = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'slug harus kebab-case (huruf kecil, angka, tanda hubung)');

/** Root-relative path or absolute https URL (e.g. an R2 asset). */
const assetSchema = z.string().refine((value) => value.startsWith('/') || value.startsWith('https://'), {
  message: 'aset harus berupa path absolut ("/...") atau URL https',
});

/** Audio summaries are NotebookLM exports, so `.m4a` is the supported format. */
const audioSchema = assetSchema.refine((value) => value.endsWith('.m4a'), {
  message: 'audio harus berformat .m4a',
});

/** Length of the audio summary as shown in schedules, e.g. `12:05` or `1:02:09`. */
const audioDurationSchema = z
  .string()
  .regex(/^(?:\d+:[0-5]\d:[0-5]\d|\d+:[0-5]\d)$/, 'durasi audio harus berformat m:ss atau j:mm:ss');

/**
 * Metadata every content type reuses (spec §13). Content-specific schemas
 * extend this so SEO, search, audio and reactions can treat entries uniformly.
 */
export const baseContentSchema = z.object({
  name: z.string().min(1),
  slug: slugSchema,
  status: statusSchema,
  lastUpdated: z.coerce.date(),
  introduction: z.string().trim().min(1).optional(),
  portrait: assetSchema.optional(),
  cover: assetSchema.optional(),
  audio: audioSchema.optional(),
  audioDuration: audioDurationSchema.optional(),
});
