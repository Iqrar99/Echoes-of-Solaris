/**
 * Main Story reading order and Next/Previous navigation (spec §8).
 *
 * Acts flow across chapter boundaries: the last Act of a chapter links to the
 * first Act of the next chapter. Ordering comes from explicit `order` fields,
 * never from filenames, and the final Act is derived from the content itself.
 */

export interface ChapterRef {
  id: string;
  order: number;
}

export interface ActRef {
  /** `<chapter-id>/<act-file>`, e.g. `chapter-01/act-02`. */
  id: string;
  order: number;
}

export interface ReadingOrderEntry {
  actId: string;
  chapterId: string;
}

export interface AdjacentActs {
  previous: ReadingOrderEntry | undefined;
  next: ReadingOrderEntry | undefined;
}

export function chapterIdOf(actId: string): string {
  const separator = actId.indexOf('/');
  if (separator <= 0) {
    throw new Error(`Act id "${actId}" harus berbentuk "<chapter>/<act>"`);
  }
  return actId.slice(0, separator);
}

function assertUniqueOrder(items: { id: string; order: number }[], scope: string): void {
  const seen = new Map<number, string>();
  for (const item of items) {
    const existing = seen.get(item.order);
    if (existing !== undefined) {
      throw new Error(`${scope}: "${existing}" dan "${item.id}" memakai order ${item.order} yang sama`);
    }
    seen.set(item.order, item.id);
  }
}

/** Flattens chapters and acts into the single sequence a reader follows. */
export function buildReadingOrder(chapters: ChapterRef[], acts: ActRef[]): ReadingOrderEntry[] {
  assertUniqueOrder(chapters, 'Main Story');

  const actsByChapter = new Map<string, ActRef[]>(chapters.map((chapter) => [chapter.id, []]));
  for (const act of acts) {
    const chapterId = chapterIdOf(act.id);
    const bucket = actsByChapter.get(chapterId);
    if (!bucket) {
      throw new Error(`Act "${act.id}" berada di chapter "${chapterId}" yang tidak memiliki chapter.yaml`);
    }
    bucket.push(act);
  }

  return [...chapters]
    .sort((a, b) => a.order - b.order)
    .flatMap((chapter) => {
      const chapterActs = actsByChapter.get(chapter.id) ?? [];
      assertUniqueOrder(chapterActs, chapter.id);
      return [...chapterActs]
        .sort((a, b) => a.order - b.order)
        .map((act) => ({ actId: act.id, chapterId: chapter.id }));
    });
}

export function getAdjacentActs(readingOrder: ReadingOrderEntry[], actId: string): AdjacentActs {
  const index = readingOrder.findIndex((entry) => entry.actId === actId);
  if (index === -1) {
    return { previous: undefined, next: undefined };
  }
  return { previous: readingOrder[index - 1], next: readingOrder[index + 1] };
}

export type ActKind = 'act' | 'prologue' | 'interlude' | 'segue';

const UNNUMBERED_LABELS: Record<Exclude<ActKind, 'act'>, string> = {
  prologue: 'Prologue',
  interlude: 'Interlude',
  segue: 'Segue',
};

export interface ActLabel {
  /** Two-digit position among the chapter's Acts; prologues, interludes and segues have none. */
  number: string | undefined;
  /** `Act 01`, `Prologue`, `Interlude` or `Segue`, for headings and navigation. */
  label: string;
}

/**
 * Labels one chapter's entries, given in reading order. Prologues, interludes and
 * segues take no number, so Acts keep their in-game numbering.
 */
export function labelActs(acts: { id: string; kind: ActKind }[]): Map<string, ActLabel> {
  let count = 0;
  return new Map(
    acts.map((act): [string, ActLabel] => {
      if (act.kind !== 'act') {
        return [act.id, { number: undefined, label: UNNUMBERED_LABELS[act.kind] }];
      }
      const number = String(++count).padStart(2, '0');
      return [act.id, { number, label: `Act ${number}` }];
    }),
  );
}
