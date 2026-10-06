import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { resonatorAttributes, resonatorRarities, resonatorWeapons } from '@/content/schemas';

export interface ResonatorOption {
  /** URL and frontmatter value. */
  value: string;
  /** Visible label; game terms stay as they appear in the game. */
  label: string;
  /** Official in-game icon (used non-commercially with attribution), root-relative under `public/`, without extension (.webp or .png). */
  icon?: string;
}

const title = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);

/** Filter groups for /resonators, in display order. `key` is the URL query name. */
export const resonatorFilterGroups = [
  {
    key: 'attribute',
    legend: 'Atribut',
    options: resonatorAttributes.map((value) => ({
      value,
      label: title(value),
      icon: `/images/icons/attributes/${value}`,
    })),
  },
  {
    key: 'weapon',
    legend: 'Senjata',
    options: resonatorWeapons.map((value) => ({
      value,
      label: title(value),
      icon: `/images/icons/weapons/${value}`,
    })),
  },
  {
    key: 'rarity',
    legend: 'Rarity',
    options: resonatorRarities.map((value) => ({ value: String(value), label: `${value}★` })),
  },
] as const satisfies readonly { key: string; legend: string; options: readonly ResonatorOption[] }[];

export type ResonatorFilterKey = (typeof resonatorFilterGroups)[number]['key'];

/** The attribute or weapon option a Resonator's frontmatter value names, for its label and icon. */
export const resonatorOption = (key: 'attribute' | 'weapon', value: string | undefined): ResonatorOption | undefined =>
  resonatorFilterGroups.find((group) => group.key === key)?.options.find((option) => option.value === value);

/** Official icons are dropped into public/ by hand; until a file exists the label stands alone. Build time only. */
export const resonatorIcon = (base: string | undefined) =>
  base === undefined
    ? undefined
    : ['.webp', '.png'].map((ext) => base + ext).find((path) => existsSync(join(process.cwd(), 'public', path)));
