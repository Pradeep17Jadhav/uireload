/** Only the lines in view, with empty space for the rest, so that thousands of them stay quick. */

import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { useIsomorphicLayoutEffect } from "../../internal";

/** Lines drawn past each edge, so that a quick scroll and the arrow keys find something there. */
const AROUND = 8;
/** What a box is taken to show before it can be measured, in pixels. */
const UNMEASURED = 600;

export type VirtualItem =
  { kind: "line"; index: number } | { kind: "space"; key: string; height: number };

interface Options {
  enabled: boolean;
  /** Identity of each line, in order. */
  keys: readonly string[];
  /** Height of a line that was not drawn yet, in pixels. */
  estimate: number;
  table: RefObject<HTMLTableElement | null>;
}

const isSpace = (row: HTMLTableRowElement): boolean => row.getAttribute("aria-hidden") === "true";

/** The last place whose offset is not past `at`. */
function placeAt(offsets: readonly number[], at: number): number {
  let low = 0;
  let high = offsets.length - 1;
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if ((offsets[middle] ?? 0) <= at) low = middle;
    else high = middle - 1;
  }
  return low;
}

export function useVirtualRows({ enabled, keys, estimate, table }: Options): {
  items: readonly VirtualItem[];
  /** Keeps a line drawn while the focus is in it, wherever the table is scrolled. */
  keep: (index: number | null) => void;
  /** Scrolls until a line is in view. It is drawn after the next render at the latest. */
  reveal: (index: number) => void;
} {
  const heights = useRef(new Map<string, number>());
  /* Settled by the first lines that are drawn. If it moved with each new one, so would the page. */
  const usual = useRef<{ for: number; height: number } | null>(null);
  const [version, setVersion] = useState(0);
  const [kept, setKept] = useState<string | null>(null);
  const [view, setView] = useState({ top: 0, height: UNMEASURED });
  const other = usual.current?.for === estimate ? usual.current.height : estimate;

  /* Where each line starts, and where the last one ends. */
  const offsets = useMemo(() => {
    const starts = [0];
    if (!enabled) return starts;
    let at = 0;
    for (const key of keys) {
      at += heights.current.get(key) ?? other;
      starts.push(at);
    }
    return starts;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `version` stands for `heights`
  }, [enabled, keys, other, version]);

  const items = useMemo((): readonly VirtualItem[] => {
    if (!enabled) return keys.map((_, index) => ({ kind: "line", index }));
    const from = Math.max(0, placeAt(offsets, view.top) - AROUND);
    const to = Math.min(keys.length - 1, placeAt(offsets, view.top + view.height) + AROUND);
    const drawn = new Set<number>();
    for (let index = from; index <= to; index += 1) drawn.add(index);
    const keptAt = kept === null ? -1 : keys.indexOf(kept);
    if (keptAt !== -1) drawn.add(keptAt);

    const result: VirtualItem[] = [];
    let next = 0;
    const space = (until: number): void => {
      const height = (offsets[until] ?? 0) - (offsets[next] ?? 0);
      if (until > next)
        result.push({ kind: "space", key: `space-${next === 0 ? 0 : until}`, height });
    };
    for (const index of [...drawn].sort((a, b) => a - b)) {
      space(index);
      result.push({ kind: "line", index });
      next = index + 1;
    }
    space(keys.length);
    return result;
  }, [enabled, kept, keys, offsets, view]);

  useEffect(() => {
    const scroller = table.current?.parentElement;
    if (!enabled || scroller == null) return undefined;
    const look = (): void => {
      const height = scroller.clientHeight || UNMEASURED;
      const top = scroller.scrollTop;
      /* Half the spare lines can scroll by before others have to be drawn. */
      setView((last) =>
        last.height === height && Math.abs(last.top - top) < (AROUND / 2) * other
          ? last
          : { top, height }
      );
    };
    look();
    scroller.addEventListener("scroll", look, { passive: true });
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(look);
    observer?.observe(scroller);
    return () => {
      scroller.removeEventListener("scroll", look);
      observer?.disconnect();
    };
  }, [enabled, other, table]);

  /* A line can be a row, the values under it and its details, so it ends where the next one starts. */
  useIsomorphicLayoutEffect(() => {
    if (!enabled) return;
    const rows = [...(table.current?.tBodies[0]?.rows ?? [])];
    const starts = rows.filter((row) => row.dataset["uirLine"] !== undefined || isSpace(row));
    let isNew = false;
    const seen: number[] = [];
    for (const [at, row] of starts.entries()) {
      const key = keys[Number(row.dataset["uirLine"] ?? -1)];
      if (key === undefined) continue;
      const end =
        starts[at + 1]?.getBoundingClientRect().top ??
        rows.at(-1)?.getBoundingClientRect().bottom ??
        0;
      const height = end - row.getBoundingClientRect().top;
      if (height <= 0) continue;
      seen.push(height);
      if (Math.abs((heights.current.get(key) ?? other) - height) < 0.5) continue;
      heights.current.set(key, height);
      isNew = true;
    }
    if (seen.length > 0 && usual.current?.for !== estimate) {
      usual.current = {
        for: estimate,
        height: seen.reduce((sum, height) => sum + height, 0) / seen.length,
      };
      /* Lines of the other row height are not as tall as they were. */
      isNew = true;
    }
    if (isNew) setVersion((last) => last + 1);
  });

  const keep = useCallback(
    (index: number | null) => {
      if (enabled) setKept(index === null ? null : (keys[index] ?? null));
    },
    [enabled, keys]
  );
  const reveal = useCallback(
    (index: number) => {
      const scroller = table.current?.parentElement;
      if (!enabled || scroller == null) return;
      setKept(keys[index] ?? null);
      const start = offsets[index] ?? 0;
      const end = offsets[index + 1] ?? start;
      const seen = scroller.clientHeight - (table.current?.tHead?.offsetHeight ?? 0);
      if (start < scroller.scrollTop) scroller.scrollTop = start;
      else if (end > scroller.scrollTop + seen) scroller.scrollTop = end - seen;
    },
    [enabled, keys, offsets, table]
  );

  return { items, keep, reveal };
}
