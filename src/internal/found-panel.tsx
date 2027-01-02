/**
 * A panel that is hidden while closed, and that the browser can still find.
 *
 * `hidden="until-found"` hides an element like `hidden` does: nothing in it is shown, focusable, or read
 * out. But find in page looks inside it, and so does a link to a piece of text, which is what a search
 * engine puts on a result. When the browser is about to show a match it fires `beforematch`, and the
 * component opens the panel.
 *
 * The box itself stays in the page then, empty. So its role, name and tab stop are taken off while it is
 * closed, or a screen reader would read an empty region and `Tab` would stop on nothing.
 *
 * The attribute is set from an effect. React writes `hidden` as a boolean, and a browser that does not know
 * the value has to keep the plain one.
 */

import { useEffect, useRef, type HTMLAttributes } from "react";
import { useIsomorphicLayoutEffect } from "./use-media-query";

const OPEN_ONLY = ["role", "aria-labelledby", "tabindex"] as const;

/** The event alone is not enough: without `content-visibility` the value would hide nothing. */
const canFind = (node: HTMLElement): boolean =>
  "onbeforematch" in node &&
  typeof CSS !== "undefined" &&
  typeof CSS.supports === "function" &&
  CSS.supports("content-visibility", "hidden");

export interface FoundPanelProps extends HTMLAttributes<HTMLDivElement> {
  hidden: boolean;
  /** Opens the panel. Without it the panel is hidden in the plain way, as one that cannot open should be. */
  onFound: (() => void) | undefined;
}

export function FoundPanel({ hidden, onFound, ...rest }: FoundPanelProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const latest = useRef(onFound);
  useEffect(() => {
    latest.current = onFound;
  });
  const findable = hidden && onFound !== undefined;

  useIsomorphicLayoutEffect(() => {
    const node = ref.current;
    if (!findable || node === null || !canFind(node)) return;
    const hide = (): void => node.setAttribute("hidden", "until-found");
    let timer: ReturnType<typeof setTimeout> | undefined;
    const found = (event: Event): void => {
      if (event.target !== node) return;
      latest.current?.();
      /* The browser takes the attribute off. A parent that keeps the panel closed needs it back. */
      timer = setTimeout(hide);
    };
    hide();
    const taken = OPEN_ONLY.map((name) => [name, node.getAttribute(name)] as const);
    for (const name of OPEN_ONLY) node.removeAttribute(name);
    node.addEventListener("beforematch", found);
    return () => {
      clearTimeout(timer);
      node.removeEventListener("beforematch", found);
      for (const [name, value] of taken) if (value !== null) node.setAttribute(name, value);
      /* Still hidden when only `onFound` went away. React does not know the value was changed. */
      if (node.hasAttribute("hidden")) node.setAttribute("hidden", "");
    };
  }, [findable]);

  return <div {...rest} ref={ref} hidden={hidden} />;
}
