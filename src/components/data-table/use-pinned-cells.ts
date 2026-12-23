/** Where pinned cells stop when the rest of a table scrolls under them. */

import type { CSSProperties, RefObject } from "react";
import { useIsomorphicLayoutEffect } from "../../internal";
import type { Pin } from "./columns";

/** The place in the row, counted from the side that the cell is pinned to. */
export const pinStyle = (pin: Pin | undefined, place: number): CSSProperties | undefined =>
  pin === undefined
    ? undefined
    : {
        [pin === "start" ? "insetInlineStart" : "insetInlineEnd"]: `var(--_${pin}-${place}, 0px)`,
      };

/**
 * Measures the headings and writes how far in each pinned cell stops, on the table. As variables and not
 * through a render, because a column that changes its width would draw every row again.
 */
export function usePinnedCells(
  table: RefObject<HTMLTableElement | null>,
  /** Changes with everything that moves or adds a column. */
  layout: string,
  enabled: boolean
): void {
  useIsomorphicLayoutEffect(() => {
    const node = table.current;
    if (!enabled || node === null) return undefined;
    const rows = [...(node.tHead?.rows ?? [])];
    const cells = [...(rows.at(-1)?.cells ?? [])];
    const measure = (): void => {
      let before = 0;
      for (const [index, cell] of cells.entries()) {
        node.style.setProperty(`--_start-${index}`, `${before}px`);
        before += cell.offsetWidth;
      }
      let after = 0;
      for (const [index, cell] of [...cells].reverse().entries()) {
        node.style.setProperty(`--_end-${index}`, `${after}px`);
        after += cell.offsetWidth;
      }
      /* The second line of headings sticks under the first. */
      const first = rows.length > 1 ? (rows[0]?.offsetHeight ?? 0) : 0;
      node.style.setProperty("--_head-1", `${first}px`);
      node.style.setProperty("--_head", `${node.tHead?.offsetHeight ?? 0}px`);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(measure);
    for (const cell of cells) observer.observe(cell);
    return () => observer.disconnect();
  }, [enabled, layout, table]);
}
