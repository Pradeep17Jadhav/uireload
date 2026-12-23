import { useEffect, useRef, type RefObject } from "react";
import { useInView } from "../hooks";

/**
 * Asks for more when the end of a list comes near, once for each length of the list. When the new items do
 * not fill the screen, the end is still in view, and it asks again.
 */
export function useAutoLoad(
  end: RefObject<Element | null>,
  {
    enabled,
    busy,
    count,
    onLoad,
  }: {
    enabled: boolean;
    /** More is on its way already. */
    busy: boolean;
    /** How many items there are. */
    count: number;
    onLoad: (() => void) | undefined;
  }
): void {
  const near = useInView(end, { margin: "200px 0px", enabled });
  const latest = useRef(onLoad);
  latest.current = onLoad;
  const asked = useRef(-1);
  useEffect(() => {
    if (!enabled || !near || busy || asked.current === count) return;
    asked.current = count;
    latest.current?.();
  }, [enabled, near, busy, count]);
}
