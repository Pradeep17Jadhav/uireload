/** A gap in the sequence, rendered as an ellipsis and not focusable. */
export const GAP_START = "gap-start" as const;
export const GAP_END = "gap-end" as const;

export type Slot = number | typeof GAP_START | typeof GAP_END;

/**
 * The page-number window, 0-based.
 *
 * The first and last pages are always present, with `siblings` pages either side of the current one.
 * The row has a constant length once the collection is long enough to need gaps
 * (`2 * siblings + 5` slots), so the row does not jump in width as the user pages through it. Near
 * either end, the window slides over rather than shrinking.
 *
 * A gap never stands for a single page: where the hidden run would be one page long, that page is
 * shown instead, because an ellipsis is no shorter than the number it hides. There are at most two
 * gaps, each with its own identity (`gap-start`, `gap-end`), so they can be keyed stably.
 */
export function paginationRange(
  current: number,
  last: number,
  siblingCount: "auto" | "all" | number
): Slot[] {
  if (last < 0) return [];
  const pages = last + 1;
  const siblings = siblingCount === "auto" ? 1 : siblingCount === "all" ? Infinity : siblingCount;

  // Everything fits in the fixed-width row: no gaps.
  if (siblingCount === "all" || pages <= 2 * siblings + 5) {
    return Array.from({ length: pages }, (_, index) => index);
  }

  const page = Math.min(Math.max(0, current), last);
  // The middle run is `2 * siblings + 1` pages, kept clear of the first two and the last two slots.
  const start = Math.min(Math.max(page - siblings, 2), last - 2 - 2 * siblings);
  const end = start + 2 * siblings;

  const out: Slot[] = [0];
  out.push(start > 2 ? GAP_START : 1);
  for (let value = start; value <= end; value += 1) out.push(value);
  out.push(end < last - 2 ? GAP_END : last - 1);
  out.push(last);
  return out;
}
