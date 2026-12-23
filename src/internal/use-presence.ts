/**
 * Keeps a closed surface in the page until its closing animation has run.
 *
 * The animation is CSS, on `[data-closing]`. Nothing here knows how long it is: the browser is asked what is
 * running, so a theme that changes it, reduced motion, and a test without animations are all right by
 * themselves. With nothing running the surface goes at once.
 */

import { useRef, useState, type RefObject } from "react";
import { useIsomorphicLayoutEffect } from "./use-media-query";

/** Animations on an element that come to an end. */
export function endingAnimations(node: Element | null): Animation[] {
  if (node === null || typeof node.getAnimations !== "function") return [];
  return node.getAnimations().filter((animation) => {
    const end = animation.effect?.getComputedTiming().endTime;
    return typeof end === "number" && Number.isFinite(end);
  });
}

export interface Presence {
  /** Whether to render the surface: while it is open, and until it has finished closing. */
  present: boolean;
  /** Whether it is on its way out. Render it as `data-closing`. */
  closing: boolean;
}

/** `nodes` are the elements whose animations are waited for. */
export function usePresence(open: boolean, nodes: readonly RefObject<Element | null>[]): Presence {
  const [present, setPresent] = useState(open);
  if (open && !present) setPresent(true);
  const latest = useRef(nodes);
  latest.current = nodes;

  const closing = present && !open;
  useIsomorphicLayoutEffect(() => {
    if (!closing) return;
    const running = latest.current.flatMap((ref) => endingAnimations(ref.current));
    if (running.length === 0) {
      setPresent(false);
      return;
    }
    let stale = false;
    void Promise.allSettled(running.map((animation) => animation.finished)).then(() => {
      if (!stale) setPresent(false);
    });
    return () => {
      stale = true;
    };
  }, [closing]);

  return { present: present || open, closing };
}

/**
 * What a surface showed while it was open, for the time that it takes to close.
 *
 * A page often clears the thing a dialog is about in the same step that closes it, and the dialog would go
 * empty before it is gone.
 */
export function useWhileOpen<T>(open: boolean, content: T): T {
  const shown = useRef(content);
  if (open) shown.current = content;
  return open ? content : shown.current;
}
