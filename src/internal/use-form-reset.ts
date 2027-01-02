/**
 * Follows the reset of the form a control is in.
 *
 * A form reset puts native inputs back by itself, but a component keeps its value in React, which hears
 * nothing. React also resets a form after its `action` has run. So every component that takes a `name`
 * calls this and goes back to its default value.
 */

import { useEffect, useRef, type RefObject } from "react";
import { rootOf } from "./dom";

/** The form a node belongs to, with the `form` attribute of a native control taken into account. */
function formOf(node: Element): HTMLFormElement | null {
  if ("form" in node) return node.form as HTMLFormElement | null;
  /* A component that is not a control itself can still name a form for the value it sends. */
  return node.querySelector<HTMLInputElement>("input[form]")?.form ?? node.closest("form");
}

/**
 * Calls `onReset` when the form around `ref` is reset, unless a handler prevented it.
 *
 * It runs before the browser puts its own controls back, and React renders after that. Listening on the
 * document means that a control that moves to another form, or joins one by `form`, is still found.
 */
export function useFormReset(ref: RefObject<Element | null>, onReset: () => void): void {
  const latest = useRef(onReset);
  latest.current = onReset;

  useEffect(() => {
    const handle = (event: Event): void => {
      const node = ref.current;
      if (event.defaultPrevented || node === null || formOf(node) !== event.target) return;
      latest.current();
    };
    /* A reset does not leave the shadow root that its form is in. */
    const root = rootOf(ref.current);
    root.addEventListener("reset", handle);
    return () => root.removeEventListener("reset", handle);
  }, [ref]);
}
