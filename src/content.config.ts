import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

import { slugId } from './content/ids';
import {
  audioFieldsSchema,
  baseContentSchema,
  requirePublishedResonatorFields,
  resonatorAudioSchema,
  resonatorFieldsSchema,
} from './content/schemas';

/*
 * Entry ids come from file paths and every `slug` must match its file or
 * folder name (see `slugId`), so `reference('characters')` values are slugs.
 */
const characters = defineCollection({
  loader: glob({ base: './content/characters', pattern: '*.mdx', generateId: slugId('file') }),
  schema: baseContentSchema
    .extend({
      type: z.literal('character'),
      introduction: z.string().trim().min(1),
      // Opt-in per entry: the "Mengandung spoiler" chip shows only when true.
      spoiler: z.boolean().default(false),
      relatedCharacters: z.array(reference('characters')).default([]),
    })
    .extend(resonatorFieldsSchema.shape)
    .extend(resonatorAudioSchema.shape)
    .superRefine(requirePublishedResonatorFields),
});

/**
 * One `chapter.yaml` per chapter folder holds the landing-page metadata.
 * The entry id is the folder name (e.g. `chapter-01`).
 */
const mainStoryChapters = defineCollection({
  loader: glob({ base: './content/main-story', pattern: '*/chapter.yaml', generateId: slugId('folder') }),
  schema: baseContentSchema.extend({
    type: z.literal('chapter'),
    // 0 is reserved for the Prologue: it sorts first and has no Roman numeral.
    order: z.number().int().nonnegative(),
    // Locations on the Main Story index, comma-separated; `·` or `|` sets a region before its place:
    // `Huanglong · Jinzhou, The Black Shores` (see src/lib/content/region.ts).
    region: z.string().trim().min(1, 'region tidak boleh kosong').optional(),
    description: z.string().min(1),
  }),
});

/**
 * One MDX document per Act. The folder decides the chapter; `order` decides
 * the position inside it so navigation never depends on filename sorting.
 * The entry id is `<chapter-folder>/<act-file>` (e.g. `chapter-01/act-01`).
 * Prologues (`prologue*.mdx`), interludes (`interlude*.mdx`) and segues
 * (`segue*.mdx`) share this collection, each with the matching `kind`.
 */
const mainStoryActs = defineCollection({
  loader: glob({
    base: './content/main-story',
    pattern: '*/{act-*,prologue*,interlude*,segue*}.mdx',
    generateId: slugId('nested'),
  }),
  // An Act is headed by its story title, so `title` replaces the shared `name`.
  schema: baseContentSchema.omit({ name: true }).extend({
    type: z.literal('act'),
    // Prologues, interludes and segues sit in reading order but take no Act number.
    kind: z.enum(['act', 'prologue', 'interlude', 'segue']).default('act'),
    title: z.string().trim().min(1, 'title tidak boleh kosong'),
    // The English in-game title, shown under the Indonesian one.
    originalTitle: z.string().trim().min(1, 'originalTitle tidak boleh kosong').optional(),
    order: z.number().int().positive(),
    relatedCharacters: z.array(reference('characters')).default([]),
    ...audioFieldsSchema.shape,
  }),
});

const companionQuests = defineCollection({
  loader: glob({ base: './content/companion-quests', pattern: '*.mdx', generateId: slugId('file') }),
  schema: baseContentSchema.extend({
    type: z.literal('companion-quest'),
    character: reference('characters').optional(),
    relatedCharacters: z.array(reference('characters')).default([]),
    ...audioFieldsSchema.shape,
  }),
});

export const collections = { characters, mainStoryChapters, mainStoryActs, companionQuests };
