/** `announce`, in the place where the app around a component is. */

import { useCallback, useRef } from "react";
import { announce, type AnnounceOptions } from "../announce";
import { useSurfaceContainer } from "./surface";

/** Has a screen reader say a text. Always the same function, so that an effect can have it as a dependency. */
export function useAnnounce(): (text: string, options?: AnnounceOptions) => void {
  const container = useSurfaceContainer();
  const latest = useRef(container);
  latest.current = container;
  return useCallback((text, options) => {
    announce(text, { ...options, container: latest.current() });
  }, []);
}
