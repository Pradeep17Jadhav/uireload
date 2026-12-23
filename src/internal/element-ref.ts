import { version, type ReactElement, type Ref } from "react";

/**
 * The ref someone gave to an element, for a component that clones it with a ref of its own.
 *
 * React 19 has it among the props, and React 18 beside them. Each warns when it is read in the other place.
 */
export function elementRef<E>(element: ReactElement): Ref<E> | undefined {
  return Number.parseInt(version, 10) >= 19
    ? (element.props as { ref?: Ref<E> }).ref
    : (element as unknown as { ref?: Ref<E> }).ref;
}
