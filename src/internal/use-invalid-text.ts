import { useCallback, useRef, useState } from "react";

/**
 * Whether the text in a field is one it cannot read, for the fields that take a typed date or time.
 *
 * `report` hears of each change once: a field that is left again with the same bad text says nothing new.
 */
export function useInvalidText(
  report: ((invalid: boolean, text: string) => void) | undefined
): readonly [boolean, (invalid: boolean, text: string) => void] {
  const [invalid, setInvalid] = useState(false);
  const last = useRef(false);
  const latest = useRef(report);
  latest.current = report;

  const set = useCallback((next: boolean, text: string) => {
    if (next === last.current) return;
    last.current = next;
    setInvalid(next);
    latest.current?.(next, text);
  }, []);
  return [invalid, set];
}
