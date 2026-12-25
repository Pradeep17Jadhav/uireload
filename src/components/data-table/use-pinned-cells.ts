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

/** The share of the visible width that pinned cells may take. */
const MOST = 0.6;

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
    const container = node.parentElement;
    const width = (selector: string): number =>
      cells.reduce((sum, cell) => sum + (cell.matches(selector) ? cell.offsetWidth : 0), 0);
    const measure = (): void => {
      /* On a phone, pinned columns would leave no room to see the others in, so they scroll as well. */
      const most = (container?.clientWidth ?? 0) * MOST;
      const start = width("[data-sticky], [data-pin='start']");
      const holdsStart = most === 0 || start <= most;
      const holdsEnd = most === 0 || start + width("[data-pin='end']") <= most;
      let before = 0;
      for (const [index, cell] of cells.entries()) {
        node.style.setProperty(`--_start-${index}`, holdsStart ? `${before}px` : "auto");
        before += cell.offsetWidth;
      }
      let after = 0;
      for (const [index, cell] of [...cells].reverse().entries()) {
        node.style.setProperty(`--_end-${index}`, holdsEnd ? `${after}px` : "auto");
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
    if (container !== null) observer.observe(container);
    return () => observer.disconnect();
  }, [enabled, layout, table]);
}
