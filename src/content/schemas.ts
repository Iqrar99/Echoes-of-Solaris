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

/**
 * Audio summaries are NotebookLM exports, so `.m4a` is the supported format. Write the R2 object key
 * (`phrolova_summary.m4a`); `audioUrl` in `@/lib/url` prefixes `PUBLIC_R2_URL`. A root-relative path or full
 * `https://` URL is still accepted and used as is.
 */
const audioSchema = z
  .string()
  .refine(
    (value) => value.startsWith('/') || value.startsWith('https://') || /^[\w-][\w./-]*$/.test(value),
    'audio harus berupa nama file R2 (mis. "jiyan.m4a"), path absolut ("/...") atau URL https',
  )
  .refine((value) => !value.split('/').includes('..'), 'nama file audio tidak boleh memuat ".."')
  .refine((value) => value.endsWith('.m4a'), 'audio harus berformat .m4a');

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
});

/** Single audio summary used by Main Story Acts and Companion Quests. */
export const audioFieldsSchema = z.object({
  audio: audioSchema.optional(),
  audioDuration: audioDurationSchema.optional(),
});

/**
 * Resonators carry two audio modes: a short summary (`Rangkuman`, the default) and a longer deep dive
 * (`Pembahasan Mendalam`). Either may be missing while it is produced; the page then marks that mode "Segera".
 */
export const resonatorAudioSchema = z.object({
  audioSummary: audioSchema.optional(),
  audioSummaryDuration: audioDurationSchema.optional(),
  audioDetail: audioSchema.optional(),
  audioDetailDuration: audioDurationSchema.optional(),
  // A leftover single `audio` would otherwise be dropped silently.
  audio: z.never({ error: 'Resonator memakai audioSummary dan audioDetail, bukan audio' }).optional(),
  audioDuration: z
    .never({ error: 'Resonator memakai audioSummaryDuration dan audioDetailDuration, bukan audioDuration' })
    .optional(),
});

/*
 * Resonator classification used by the /resonators filters. Values are the
 * lowercase English game terms; they double as URL query values
 * (`?attribute=aero&weapon=sword&rarity=5`), so they stay English.
 */
export const resonatorAttributes = ['aero', 'electro', 'fusion', 'glacio', 'havoc', 'spectro'] as const;
export const resonatorWeapons = ['broadblade', 'sword', 'pistols', 'gauntlets', 'rectifier'] as const;
export const resonatorRarities = [4, 5] as const;

export const resonatorFieldsSchema = z.object({
  attribute: z.enum(resonatorAttributes).optional(),
  weapon: z.enum(resonatorWeapons).optional(),
  rarity: z.union([z.literal(4), z.literal(5)]).optional(),
  /*
   * Game version the Resonator was first playable in ("1.0", "2.6"). Optional; the index offers a
   * "Rilis terbaru" sort only once Resonators carry more than one version. Quoted in YAML so "2.10"
   * does not turn into the number 2.1.
   */
  releaseVersion: z
    .string({ error: 'releaseVersion ditulis dalam tanda kutip, misalnya releaseVersion: "1.0"' })
    .regex(/^\d+\.\d+$/, { error: 'releaseVersion berformat versi game, misalnya "1.0" atau "2.6"' })
    .optional(),
});

/**
 * Drafts may leave classification and portrait empty while they are written;
 * a published Resonator must have all of them so the index can show and filter it.
 */
export function requirePublishedResonatorFields(
  data: { status: ContentStatus; portrait?: string | undefined } & z.infer<typeof resonatorFieldsSchema>,
  ctx: z.RefinementCtx,
): void {
  if (data.status !== 'published') return;
  for (const field of ['attribute', 'weapon', 'rarity', 'portrait'] as const) {
    if (data[field] === undefined) {
      ctx.addIssue({ code: 'custom', path: [field], message: `${field} wajib diisi untuk Resonator yang terbit` });
    }
  }
}
