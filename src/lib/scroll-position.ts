/**
 * Index of the last item whose top edge has reached the reading line; the first item until one has, and -1 for an
 * empty list. Tops are viewport offsets in document order.
 */
export function lastPassed(tops: readonly number[], line: number): number {
  if (tops.length === 0) return -1;
  return Math.max(
    0,
    tops.findLastIndex((top) => top <= line),
  );
}
