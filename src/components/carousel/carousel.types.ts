import type { HTMLAttributes, ReactNode, Ref } from "react";
import type { Messages } from "../../i18n";
import type { PartClassNames } from "../../types";

/** Inner parts of a carousel, for `classNames`. */
export type CarouselPart =
  | "root"
  | "frame"
  | "viewport"
  | "slide"
  | "previous"
  | "next"
  | "controls"
  | "dots"
  | "count"
  | "dot"
  | "play";

export interface CarouselOwnProps {
  /** The slides. Each child is one. */
  children: ReactNode;
  /** What is in it: "Photos of the room". The accessible name. */
  label: string;
  /** Position of the first slide in view, when you control it. */
  index?: number | undefined;
  /** Position it starts on. @default 0 */
  defaultIndex?: number | undefined;
  /** Called with the position once it has changed, by a button, a swipe or by itself. */
  onIndexChange?: ((index: number) => void) | undefined;
  /** How many slides are in view. `1.2` lets the next one peek in. @default 1 */
  slidesPerView?: number | undefined;
  /** The narrowest a slide may get, as a CSS length. Fewer are shown when they would be narrower. */
  minSlideWidth?: number | string | undefined;
  /** How many slides a button moves by. @default 1 */
  slidesPerMove?: number | undefined;
  /** Goes from the last slide to the first, and back. @default false */
  loop?: boolean | undefined;
  /** Moves on by itself after this many milliseconds. Adds a pause button. */
  autoPlay?: number | undefined;
  /** Where the arrows are. @default "inside" */
  arrows?: "inside" | "outside" | "none" | undefined;
  /** Shows a dot for each position. @default true */
  dots?: boolean | undefined;
  /**
   * What the dots look like: `dots`, `bars` that share a line, or `count`, which writes "3 of 12" in place of
   * them, for more slides than there is room for.
   *
   * @default "dots"
   */
  indicator?: "dots" | "bars" | "count" | undefined;
  /** Space between slides, as a CSS length. @default "1rem" */
  gap?: number | string | undefined;
  /** Replaces the built-in strings, for translation. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<CarouselPart> | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLElement> | undefined;
}

export type CarouselProps = CarouselOwnProps &
  Omit<HTMLAttributes<HTMLElement>, keyof CarouselOwnProps>;
