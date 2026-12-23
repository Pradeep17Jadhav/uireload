/** TransitionGroup: a list whose items come, go and change places with a movement. */

import { Children, forwardRef, isValidElement, useReducer, useRef, type ReactElement } from "react";
import { composeRefs, cx, useDefaultProps, useIsomorphicLayoutEffect } from "../../internal";
import { Transition } from "./transition";
import type { TransitionGroupProps } from "./transition.types";

interface Entry {
  key: string;
  child: ReactElement;
  leaving: boolean;
}

interface Place {
  left: number;
  top: number;
}

/** The new children, with those that are on their way out after the neighbour they had. */
export function mergeEntries(before: readonly Entry[], children: readonly ReactElement[]): Entry[] {
  const next: Entry[] = children.map((child) => ({
    key: String(child.key),
    child,
    leaving: false,
  }));
  const here = new Set(next.map((entry) => entry.key));
  before.forEach((entry, index) => {
    if (here.has(entry.key)) return;
    let at = 0;
    for (let back = index - 1; back >= 0; back -= 1) {
      const neighbour = next.findIndex((other) => other.key === before[back]?.key);
      if (neighbour === -1) continue;
      at = neighbour + 1;
      break;
    }
    next.splice(at, 0, { ...entry, leaving: true });
  });
  return next;
}

/**
 * A list whose items come and go with a movement, while the others move to their new places.
 *
 * **Use when** people add, remove, filter or sort what is on the screen, and should be able to follow it.
 *
 * **Use instead:** `Transition` for one thing that comes and goes, `Toaster` for messages.
 *
 * **Note:** every child needs a `key` of its own, not its position in the list.
 *
 * @example
 * ```tsx
 * import { useState } from "react";
 * import { Button } from "uireload/components/button";
 * import { TransitionGroup } from "uireload/components/transition";
 *
 * function Guests() {
 *   const [names, setNames] = useState(["Asha", "Vikram", "Mei"]);
 *   return (
 *     <TransitionGroup as="ul" itemAs="li" effect="grow">
 *       {names.map((name) => (
 *         <Button key={name} onClick={() => setNames(names.filter((other) => other !== name))}>
 *           {name}
 *         </Button>
 *       ))}
 *     </TransitionGroup>
 *   );
 * }
 * ```
 */
export const TransitionGroup = forwardRef<HTMLElement, TransitionGroupProps>(
  function TransitionGroup(inProps, ref) {
    const {
      children,
      effect = "fade",
      direction,
      distance,
      origin,
      duration,
      easing,
      appear = false,
      stagger = 0,
      move = true,
      as: Element = "div",
      itemAs = "div",
      itemClassName,
      className,
      ...rest
    } = useDefaultProps("TransitionGroup", inProps);
    const [, render] = useReducer((count: number) => count + 1, 0);

    const committed = useRef<readonly Entry[] | null>(null);
    const started = committed.current !== null;
    const entries = mergeEntries(
      committed.current ?? [],
      Children.toArray(children).filter<ReactElement>(isValidElement)
    );

    const root = useRef<HTMLElement | null>(null);
    const nodes = useRef(new Map<string, HTMLElement>());
    const places = useRef(new Map<string, Place>());
    const moves = useRef(new Map<string, { animation: Animation; from: Place }>());

    useIsomorphicLayoutEffect(() => {
      committed.current = entries;
      if (!move) return;
      const now = new Map<string, Place>();
      for (const [key, node] of nodes.current) {
        now.set(key, { left: node.offsetLeft, top: node.offsetTop });
      }
      const tokens = root.current === null ? null : getComputedStyle(root.current);
      const length = Number.parseFloat(tokens?.getPropertyValue("--uir-duration-slow") ?? "0");
      for (const [key, place] of now) {
        const old = places.current.get(key);
        const node = nodes.current.get(key);
        if (old === undefined || node === undefined) continue;
        if (old.left === place.left && old.top === place.top) continue;
        /* Reduced motion makes every duration next to nothing. */
        if (typeof node.animate !== "function" || !(length >= 1)) continue;
        const last = moves.current.get(key);
        const rest =
          last?.animation.playState === "running"
            ? 1 - (last.animation.effect?.getComputedTiming().progress ?? 1)
            : 0;
        const from = {
          left: old.left - place.left + (last?.from.left ?? 0) * rest,
          top: old.top - place.top + (last?.from.top ?? 0) * rest,
        };
        last?.animation.cancel();
        /* `transform`, because the effects use the separate `translate`, `scale` and `rotate`. */
        const animation = node.animate(
          [{ transform: `translate(${from.left}px, ${from.top}px)` }, { transform: "none" }],
          { duration: length, easing: "ease-out" }
        );
        moves.current.set(key, { animation, from });
      }
      places.current = now;
    });

    let joining = 0;
    const known = new Set(committed.current?.map((entry) => entry.key));
    return (
      <Element
        {...rest}
        ref={composeRefs(root, ref)}
        className={cx("uir-transition-group", className)}
      >
        {entries.map((entry) => {
          const wait = known.has(entry.key) || (!started && !appear) ? 0 : stagger * joining++;
          return (
            <Transition
              key={entry.key}
              ref={(node: HTMLElement | null) => {
                if (node === null) nodes.current.delete(entry.key);
                else nodes.current.set(entry.key, node);
              }}
              as={itemAs}
              className={itemClassName}
              in={!entry.leaving}
              appear={started || appear}
              delay={wait}
              unmountOnExit
              effect={effect}
              direction={direction}
              distance={distance}
              origin={origin}
              duration={duration}
              easing={easing}
              onTransitionDone={(open) => {
                if (open) return;
                committed.current = (committed.current ?? []).filter(
                  (other) => other.key !== entry.key || !other.leaving
                );
                render();
              }}
            >
              {entry.child}
            </Transition>
          );
        })}
      </Element>
    );
  }
);
