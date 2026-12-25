/** How much a row of page buttons leaves out, so that the rest stay on one line. */

import { useState, type RefObject } from "react";
import { innerWidth, useIsomorphicLayoutEffect } from "../../internal";

/** Each step leaves out what the one before it did, and something more. */
export const FIT = { all: 0, ownLine: 1, noEnds: 2, noSiblings: 3, compact: 4 } as const;

interface Fit {
  /** The row this was measured for. Another row starts over. */
  key: string;
  level: number;
  /** The width of the parent when the level was found. */
  width: number;
}

export function useFit(
  element: RefObject<HTMLElement | null>,
  enabled: boolean,
  key: string
): number {
  const [found, setFound] = useState<Fit>({ key, level: FIT.all, width: 0 });
  const fit = found.key === key ? found : { key, level: FIT.all, width: 0 };
  const { level, width } = fit;

  /* Before the row is painted, one step after another until it fits. */
  useIsomorphicLayoutEffect(() => {
    const row = element.current;
    if (!enabled || row === null || level >= FIT.compact) return;
    const buttons = row.querySelectorAll<HTMLElement>(
      ".uir-pagination__control, .uir-pagination__page"
    );
    const first = buttons[0];
    const last = buttons[buttons.length - 1];
    if (first === undefined || last === undefined || first.offsetTop === last.offsetTop) return;
    setFound({ key, level: level + 1, width });
  }, [element, enabled, key, level, width]);

  /*
   * The parent is watched and not the row, whose own width may depend on the level. A wider parent
   * starts over from the whole row, and a narrower one goes on from here.
   */
  useIsomorphicLayoutEffect(() => {
    const parent = element.current?.parentElement;
    if (!enabled || !parent || typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(() => {
      const next = innerWidth(parent);
      setFound((last) => {
        if (last.key === key && last.width === next) return last;
        const wider = last.key !== key || next > last.width;
        return { key, level: wider ? FIT.all : last.level, width: next };
      });
    });
    observer.observe(parent);
    return () => observer.disconnect();
  }, [element, enabled, key]);

  return enabled ? level : FIT.all;
}
