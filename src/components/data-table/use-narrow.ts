/** Which breakpoints an element is narrower than, as the container queries of the table see it. */

import { useState, type RefObject } from "react";
import { useIsomorphicLayoutEffect } from "../../internal";

type Breakpoint = "sm" | "md" | "lg";

const WIDTHS: Readonly<Record<Breakpoint, number>> = { sm: 600, md: 900, lg: 1200 };
const NONE: ReadonlySet<Breakpoint> = new Set();

export function useNarrow(
  element: RefObject<HTMLElement | null>,
  enabled: boolean
): ReadonlySet<Breakpoint> {
  const [narrow, setNarrow] = useState(NONE);
  useIsomorphicLayoutEffect(() => {
    const node = element.current;
    if (!enabled || node === null || typeof ResizeObserver === "undefined") return undefined;
    const measure = (): void => {
      const { width } = node.getBoundingClientRect();
      /* Without a layout, as in a test, nothing is narrow. */
      const next = (Object.keys(WIDTHS) as Breakpoint[]).filter(
        (name) => width > 0 && width < WIDTHS[name]
      );
      setNarrow((last) => (last.size === next.length ? last : new Set(next)));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [element, enabled]);
  return enabled ? narrow : NONE;
}
