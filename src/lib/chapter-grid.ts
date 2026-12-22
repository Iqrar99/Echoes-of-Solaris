/**
 * Columns for the "Lompat ke Chapter" cards on the Main Story index. Rows are always full: when the count does not
 * divide evenly, the first card (the Prologue) spans the cells left over.
 */
export interface ChapterGrid {
  /** Cards per row on wide screens. */
  columns: number;
  /** Cells the first card spans on wide screens. */
  firstWide: number;
  /** Cells the first card spans in the two-column layout of smaller screens. */
  firstPair: number;
}

const wideColumns = (count: number): number => {
  if (count <= 5) return Math.max(count, 1);
  if (count % 5 === 0) return 5;
  return count % 3 === 0 ? 3 : 4;
};

const firstSpan = (count: number, columns: number): number => 1 + ((columns - (count % columns)) % columns);

export function chapterGrid(count: number): ChapterGrid {
  const columns = wideColumns(count);
  return { columns, firstWide: firstSpan(count, columns), firstPair: firstSpan(count, 2) };
}
