/** Whether the place an element is in has room for what it wants to show. */

import { useState, type RefObject } from "react";
import { useIsomorphicLayoutEffect } from "./use-media-query";

/**
 * True while the parent of the element is narrower than `needed` pixels.
 *
 * The parent is measured and not the element, whose own width may depend on the answer. False on the
 * server and in a test, where nothing has a width.
 */
export function useTooNarrow(
  element: RefObject<HTMLElement | null>,
  needed: number,
  enabled: boolean
): boolean {
  const [narrow, setNarrow] = useState(false);

  useIsomorphicLayoutEffect(() => {
    const parent = element.current?.parentElement;
    if (!enabled || !parent || typeof ResizeObserver === "undefined") return undefined;
    const measure = (): void => {
      const width = innerWidth(parent);
      setNarrow(width > 0 && width < needed);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(parent);
    return () => observer.disconnect();
  }, [element, needed, enabled]);

  return enabled && narrow;
}

/** The width inside the padding. */
export function innerWidth(node: HTMLElement): number {
  const { paddingLeft, paddingRight } = getComputedStyle(node);
  return (
    node.clientWidth -
    (Number.parseFloat(paddingLeft) || 0) -
    (Number.parseFloat(paddingRight) || 0)
  );
}
