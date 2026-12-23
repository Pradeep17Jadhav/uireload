import { useMemo, useState, type RefObject } from "react";

/**
 * A ref whose identity changes when its node does.
 *
 * What is in a `Portal` arrives one commit after it is opened, so an effect that only depends on `open`
 * finds no node, and does not run again. One that depends on this ref does.
 */
export function useNodeRef<E extends Element>(): [
  ref: RefObject<E | null>,
  attach: (node: E | null) => void,
] {
  const [node, attach] = useState<E | null>(null);
  const ref = useMemo(() => ({ current: node }), [node]);
  return [ref, attach];
}
