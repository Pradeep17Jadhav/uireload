/**
 * Moves the mark of a selection from the old item to the new one: the line under a tab, the thumb of a
 * segmented control.
 *
 * The mark stays a pseudo-element of the selected item, so with no script it is already in the right
 * place, on the server too, and nothing has to be measured to keep it there. When the selection changes,
 * this starts it from where it was drawn a moment ago.
 */

import { useRef, type RefObject } from "react";
import { useIsomorphicLayoutEffect } from "./use-media-query";

interface Edges {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

interface Flight {
  animation: Animation;
  offset: Edges;
}

const REST: Edges = { left: 0, right: 0, top: 0, bottom: 0 };

/** A CSS time in milliseconds. */
function milliseconds(value: string): number {
  const amount = Number.parseFloat(value);
  if (!Number.isFinite(amount)) return 0;
  return /[^m]s\s*$/.test(value) ? amount * 1000 : amount;
}

const pixels = (value: string): number => {
  const amount = Number.parseFloat(value);
  return Number.isFinite(amount) ? amount : 0;
};

/** How far the mark still is from its item, when it had not arrived. */
function remaining(flight: Flight | null): Edges {
  if (flight === null || flight.animation.playState !== "running") return REST;
  const progress = flight.animation.effect?.getComputedTiming().progress ?? 1;
  const left = 1 - progress;
  return {
    left: flight.offset.left * left,
    right: flight.offset.right * left,
    top: flight.offset.top * left,
    bottom: flight.offset.bottom * left,
  };
}

export interface SlidingMarkOptions {
  /** Holds every item. */
  container: RefObject<Element | null>;
  /** Finds the element that carries the mark, inside the container. */
  selector: string;
  /** The pseudo-element that draws it. */
  pseudo: "::before" | "::after";
  /** What is selected. The mark moves when this changes. */
  current: unknown;
  /** `false` leaves the mark alone, for a control that can have several. @default true */
  enabled?: boolean | undefined;
}

export function useSlidingMark({
  container,
  selector,
  pseudo,
  current,
  enabled = true,
}: SlidingMarkOptions): void {
  const last = useRef<HTMLElement | null>(null);
  const flight = useRef<Flight | null>(null);

  useIsomorphicLayoutEffect(() => {
    const host = enabled ? (container.current?.querySelector<HTMLElement>(selector) ?? null) : null;
    const from = last.current;
    const before = flight.current;
    last.current = host;
    if (host === null || from === null || host === from || !from.isConnected) return;
    if (typeof host.animate !== "function") return;

    const tokens = getComputedStyle(host);
    const duration = milliseconds(tokens.getPropertyValue("--uir-duration-slow"));
    /* Reduced motion makes every duration next to nothing. */
    if (duration < 1) return;

    const start = from.getBoundingClientRect();
    const end = host.getBoundingClientRect();
    if (start.width === 0 || end.width === 0) return;
    const late = remaining(before);
    before?.animation.cancel();
    const offset: Edges = {
      left: start.left - end.left + late.left,
      right: end.right - start.right + late.right,
      top: start.top - end.top + late.top,
      bottom: end.bottom - start.bottom + late.bottom,
    };

    const drawn = getComputedStyle(host, pseudo);
    const frame: Record<string, string> = {};
    for (const [a, b] of [
      ["left", "right"],
      ["top", "bottom"],
    ] as const) {
      if (Math.abs(offset[a]) < 0.5 && Math.abs(offset[b]) < 0.5) continue;
      frame[a] = `${pixels(drawn[a]) + offset[a]}px`;
      frame[b] = `${pixels(drawn[b]) + offset[b]}px`;
    }
    if (Object.keys(frame).length === 0) return;

    const rest = Object.fromEntries(
      Object.keys(frame).map((side) => [side, drawn[side as "left"]])
    );
    const easing = tokens.getPropertyValue("--uir-easing-emphasized").trim();
    try {
      const animation = host.animate([frame, rest], {
        duration,
        easing: easing === "" ? "ease" : easing,
        pseudoElement: pseudo,
      });
      flight.current = { animation, offset };
    } catch {
      /* A browser that cannot animate a pseudo-element, or an easing it does not know: it just moves. */
      flight.current = null;
    }
  }, [container, current, enabled, pseudo, selector]);
}
