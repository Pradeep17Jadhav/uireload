import type { ElementType, HTMLAttributes, ReactNode, Ref } from "react";

/**
 * How the content comes and goes.
 *
 * - `fade`: it appears in place.
 * - `grow`: it fades and grows a little, for a panel that opens from a button.
 * - `zoom`: it grows from nothing, for a badge or a round button.
 * - `slide`: it moves in, for a bar or a message at an edge.
 * - `blur`: it comes into focus, for a picture or a block of text.
 * - `flip`: it turns over, for a card.
 */
export type TransitionEffect = "fade" | "grow" | "zoom" | "slide" | "blur" | "flip";

/** The way it moves as it comes in. It leaves the way it came. */
export type TransitionDirection = "up" | "down" | "start" | "end";

/** One of the theme's lengths, or milliseconds. */
export type TransitionDuration = "fast" | "normal" | "slow" | number;

interface SharedTransitionProps {
  /** How it comes and goes. @default "fade" */
  effect?: TransitionEffect | undefined;
  /** Which way it moves in, for `slide` and `flip`. @default "up" */
  direction?: TransitionDirection | undefined;
  /**
   * How far `slide` moves: pixels, or any CSS length. `"100%"` is its own size, `"100vw"` the width of the
   * page. A short way such as `16` fades at the same time.
   *
   * @default "100%"
   */
  distance?: number | string | undefined;
  /** The point `grow` and `zoom` start from, as in CSS: `"top left"`. @default "center" */
  origin?: string | undefined;
  /** How long it takes. Give the way in and the way out apart with an object. By default out is quicker. */
  duration?:
    | TransitionDuration
    | { enter?: TransitionDuration | undefined; exit?: TransitionDuration | undefined }
    | undefined;
  /** The curve of the movement, as in CSS. By default that of the theme. */
  easing?: string | undefined;
}

export interface TransitionOwnProps extends SharedTransitionProps {
  /** Shown (`true`) or gone (`false`). @default true */
  in?: boolean | undefined;
  /** Plays when it is first drawn as well. @default false */
  appear?: boolean | undefined;
  /** How long to wait before it starts to come in, in milliseconds. @default 0 */
  delay?: number | undefined;
  /** Takes the content off the page once it is gone, and with it the room it had. A search engine does not find it then. @default false */
  unmountOnExit?: boolean | undefined;
  /** Called when it has come in, with `true`, or gone, with `false`. */
  onTransitionDone?: ((open: boolean) => void) | undefined;
  /** The element to draw. @default "div" */
  as?: ElementType | undefined;
  /** The content. */
  children?: ReactNode;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLElement> | undefined;
}

export type TransitionProps = TransitionOwnProps &
  Omit<HTMLAttributes<HTMLElement>, keyof TransitionOwnProps>;

export interface TransitionGroupOwnProps extends SharedTransitionProps {
  /** Elements, each with a `key`. One that is taken away stays until it has gone. */
  children?: ReactNode;
  /** Plays for the ones that are there from the start as well. @default false */
  appear?: boolean | undefined;
  /** How long each one waits after the one before it, when several come at once, in milliseconds. @default 0 */
  stagger?: number | undefined;
  /** Moves the others smoothly to their new places, when one comes, goes or changes places. @default true */
  move?: boolean | undefined;
  /** The element around them, such as `"ul"`. @default "div" */
  as?: ElementType | undefined;
  /** The element around each one, such as `"li"`. @default "div" */
  itemAs?: ElementType | undefined;
  /** A class for the element around each one. */
  itemClassName?: string | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLElement> | undefined;
}

export type TransitionGroupProps = TransitionGroupOwnProps &
  Omit<HTMLAttributes<HTMLElement>, keyof TransitionGroupOwnProps>;
