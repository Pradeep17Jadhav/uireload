/**
 * Collapse: shows and hides content with a size transition.
 *
 * The transition is a grid track going from `0fr` to `1fr`, so the content's natural size is
 * never measured in JavaScript and the animation is right for content that changes while open.
 * Collapsed content is `inert` and hidden from assistive technology, so it cannot be tabbed into.
 */

import { forwardRef, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { composeRefs, cx, endingAnimations, useDefaultProps } from "../../internal";
import type { CollapseProps } from "./collapse.types";

/**
 * Shows or hides content with a smooth change of size.
 *
 * **Use when** one block opens under a control you built yourself, such as "Show details".
 *
 * **Use instead:** `Accordion` for titled sections that open and close.
 *
 * **Note:** It has no button of its own: control it with `in`.
 *
 * @example
 * ```tsx
 * import { useState } from "react";
 * import { Button } from "uireload/components/button";
 * import { Collapse } from "uireload/components/collapse";
 *
 * function Details() {
 *   const [open, setOpen] = useState(false);
 *   return (
 *     <>
 *       <Button aria-expanded={open} onClick={() => setOpen(!open)}>
 *         Show details
 *       </Button>
 *       <Collapse in={open}>Order placed on 3 March.</Collapse>
 *     </>
 *   );
 * }
 * ```
 */
export const Collapse = forwardRef<HTMLDivElement, CollapseProps>(function Collapse(inProps, ref) {
  const {
    in: open,
    orientation = "vertical",
    collapsedSize = "0px",
    unmountOnExit = false,
    onTransitionDone,
    classNames,
    className,
    style,
    children,
    onTransitionEnd,
    ...rest
  } = useDefaultProps("Collapse", inProps);

  const innerRef = useRef<HTMLDivElement | null>(null);
  /* Whether the content is mounted: always while open, and until the exit finishes. */
  const [mounted, setMounted] = useState(open || !unmountOnExit);

  useEffect(() => {
    if (open) {
      setMounted(true);
      return;
    }
    if (!unmountOnExit) return;
    // A fallback for when no transition runs (reduced motion off-screen, or no layout).
    const timer = setTimeout(() => setMounted(false), 400);
    return () => clearTimeout(timer);
  }, [open, unmountOnExit]);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const setRoot = useMemo(() => composeRefs(rootRef, ref), [ref]);

  /* What was last reported as done, so that two properties that end do not report it twice. */
  const settled = useRef(open);
  const latestDone = useRef(onTransitionDone);
  latestDone.current = onTransitionDone;
  const finish = useCallback((now: boolean): void => {
    if (settled.current === now) return;
    settled.current = now;
    latestDone.current?.(now);
  }, []);

  /* With reduced motion, or in a part of the page that is not shown, no transition runs and none ends. */
  useEffect(() => {
    if (settled.current !== open && endingAnimations(rootRef.current).length === 0) finish(open);
  }, [finish, open]);

  /* `inert` is set as a DOM property, which works the same across React versions. */
  useEffect(() => {
    const node = innerRef.current;
    if (node !== null) node.inert = !open;
  }, [open, mounted]);

  const size = typeof collapsedSize === "number" ? `${collapsedSize}px` : collapsedSize;

  return (
    <div
      {...rest}
      ref={setRoot}
      className={cx("uir-collapse", classNames?.root, className)}
      style={{ ...style, ["--uir-collapse-min" as string]: size }}
      data-open={open ? "" : undefined}
      data-orientation={orientation}
      data-partial={size === "0px" || size === "0" ? undefined : ""}
      onTransitionEnd={(event) => {
        onTransitionEnd?.(event);
        if (event.target !== event.currentTarget) return;
        if (!open && unmountOnExit) setMounted(false);
        finish(open);
      }}
    >
      <div
        ref={innerRef}
        className={cx("uir-collapse__inner", classNames?.["inner"])}
        aria-hidden={open ? undefined : true}
      >
        {mounted ? children : null}
      </div>
    </div>
  );
});
