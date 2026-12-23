/** Transition: shows and hides its content with a movement, in plain CSS. */

import { forwardRef, useEffect, useRef, useState, type CSSProperties } from "react";
import {
  composeRefs,
  cssLength,
  cx,
  endingAnimations,
  useDefaultProps,
  useIsomorphicLayoutEffect,
  usePresence,
} from "../../internal";
import type { TransitionDuration, TransitionProps } from "./transition.types";

const TOKENS = {
  fast: "var(--uir-duration-fast)",
  normal: "var(--uir-duration)",
  slow: "var(--uir-duration-slow)",
} as const;

const time = (duration: TransitionDuration | undefined): string | undefined =>
  duration === undefined
    ? undefined
    : typeof duration === "number"
      ? `${duration}ms`
      : TOKENS[duration];

/**
 * Shows and hides its content with a movement: fade, grow, zoom, slide, blur or flip.
 *
 * **Use when** something comes or goes on the page and people should see where from: a message, a panel,
 * a round button that appears on scrolling.
 *
 * **Use instead:** `Collapse` when the room it takes should open and close too, `TransitionGroup` for a
 * list that items join and leave. `Dialog`, `Drawer` and `Snackbar` move by themselves.
 *
 * **Note:** when it is turned around halfway, it goes back from where it is. Nothing moves for people who
 * asked their system for less motion.
 *
 * @example
 * ```tsx
 * import { useState } from "react";
 * import { Button } from "uireload/components/button";
 * import { Transition } from "uireload/components/transition";
 *
 * function Details() {
 *   const [open, setOpen] = useState(false);
 *   return (
 *     <>
 *       <Button onClick={() => setOpen(!open)}>Details</Button>
 *       <Transition in={open} effect="slide" distance={16} unmountOnExit>
 *         Sent on Tuesday, and read twice.
 *       </Transition>
 *     </>
 *   );
 * }
 * ```
 */
export const Transition = forwardRef<HTMLElement, TransitionProps>(
  function Transition(inProps, ref) {
    const {
      in: open = true,
      effect = "fade",
      direction = "up",
      distance = "100%",
      origin,
      duration,
      easing,
      delay = 0,
      appear = false,
      unmountOnExit = false,
      onTransitionDone,
      as: Element = "div",
      className,
      style,
      children,
      ...rest
    } = useDefaultProps("Transition", inProps);

    const node = useRef<HTMLElement | null>(null);
    const { present } = usePresence(open, [node]);
    /* It is drawn as gone first, or there would be nothing to move from. */
    const [arrived, setArrived] = useState(open && !appear);
    const shown = open && arrived;
    useIsomorphicLayoutEffect(() => {
      if (open) node.current?.getBoundingClientRect();
      setArrived(open);
    }, [open]);

    const done = useRef(onTransitionDone);
    done.current = onTransitionDone;
    const first = useRef(true);
    const [settledAt, setSettledAt] = useState(shown);
    useEffect(() => {
      if (first.current) {
        first.current = false;
        return;
      }
      let stale = false;
      const running = endingAnimations(node.current).map((animation) => animation.finished);
      void Promise.allSettled(running).then(() => {
        if (stale) return;
        setSettledAt(shown);
        done.current?.(shown);
      });
      return () => {
        stale = true;
      };
    }, [shown]);

    /* Set as a property, which works the same across React versions. */
    useEffect(() => {
      if (node.current !== null) node.current.inert = !open;
    }, [open, present]);

    if (unmountOnExit && !present) return null;

    const enter = typeof duration === "object" ? duration.enter : duration;
    const exit = typeof duration === "object" ? duration.exit : duration;
    const settings: Record<string, string | undefined> = {
      "--uir-transition-enter": time(enter),
      "--uir-transition-exit": time(exit),
      "--uir-transition-easing": easing,
      "--uir-transition-delay": delay > 0 ? `${delay}ms` : undefined,
      "--uir-transition-origin": origin,
      "--uir-transition-distance": distance === "100%" ? undefined : cssLength(distance),
    };
    return (
      <Element
        {...rest}
        ref={composeRefs(node, ref)}
        className={cx("uir-transition", className)}
        style={{ ...(settings as CSSProperties), ...style }}
        data-effect={effect}
        data-direction={effect === "slide" || effect === "flip" ? direction : undefined}
        data-near={effect === "slide" && distance !== "100%" ? "" : undefined}
        data-state={shown ? "in" : "out"}
        data-moving={settledAt === shown ? undefined : ""}
        aria-hidden={open ? rest["aria-hidden"] : true}
      >
        {children}
      </Element>
    );
  }
);
