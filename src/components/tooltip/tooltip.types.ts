/**
 * Tooltip prop types.
 *
 * The reconciliation this file's props encode — which reference implementation backed each
 * non-obvious choice — is recorded in `docs/references.md`, which is not published.
 */

import type { CSSProperties, HTMLAttributes, ReactNode, Ref } from "react";
import type { Tone } from "../../foundations";

/**
 * Where the tooltip sits relative to its trigger.
 *
 * The four are the ones that work on every trigger geometry. `left` / `right` are reachable by
 * flipping `side` on a `vertical` placement, so eight enum values would be four.
 */
export type TooltipPlacement = "top" | "bottom" | "start" | "end";

export interface TooltipOwnProps {
  /**
   * The thing being described: what the user hovers over or focuses.
   *
   * It is wrapped in a `<span tabIndex={0}>`, so plain text can be reached with the keyboard. A control
   * is already focusable, so wrapping one adds a second tab stop; prefer the control's own name there.
   */
  children?: ReactNode | undefined;

  /** The tooltip's text. Without it there is no tooltip. */
  label?: ReactNode | undefined;

  /**
   * Where the tooltip sits.
   *
   * `start` and `end` rather than `left` / `right`, so the tooltip appears on the
   * reading direction's leading or trailing edge and mirrors in RTL without a second prop.
   *
   * @default "top"
   */
  placement?: TooltipPlacement | undefined;

  /**
   * Gap between the trigger and the tooltip.
   *
   * In pixels. A tooltip with no gap looks like it is part of the thing it describes, which defeats
   * the whole point of it being a separate object.
   *
   * @default 8
   */
  offset?: number | undefined;

  /**
   * How long the pointer must rest before the tooltip appears.
   *
   * Not zero, and that is the component's most consequential default. A tooltip that appears on hover
   * with no delay fires on every pass of the pointer across a toolbar, which is how a tooltip starts
   * feeling like an attack.
   *
   * @default 400
   */
  delay?: number | undefined;

  /**
   * How long the tooltip stays after the pointer leaves.
   *
   * A grace period, and it is what makes the tooltip usable: moving the pointer onto the tooltip
   * itself — to read it, or to select its text — must not dismiss it.
   *
   * @default 200
   */
  hideDelay?: number | undefined;

  /**
   * How long a finger must rest on the trigger before the tooltip opens.
   *
   * A tap is an activation on touch screens, so a tooltip that opened on every tap would flash
   * over every button press. A long press is the touch equivalent of hovering.
   *
   * @default 700
   */
  touchDelay?: number | undefined;

  /**
   * How long the tooltip stays after the finger lifts.
   *
   * @default 1500
   */
  touchHideDelay?: number | undefined;

  /**
   * Draws the pointer triangle, which follows the trigger when the surface had to shift to stay
   * on screen.
   *
   * @default true
   */
  arrow?: boolean | undefined;

  /** Colour of the tooltip. @default "neutral" */
  tone?: Tone | undefined;

  /**
   * `plain` is the surface of the page with an edge, for longer text and for content with colours of its own.
   * `soft` is a pale ground in the colour of `tone`.
   *
   * @default "solid"
   */
  variant?: "solid" | "soft" | "plain" | undefined;

  /** Widest it gets before the text goes to a second line. A number is pixels. */
  maxWidth?: number | string | undefined;

  /**
   * Controlled open state. Leave it out and the tooltip opens on hover and focus.
   */
  open?: boolean | undefined;

  /**
   * Called when the tooltip would open or close, with the next state.
   *
   * Lets a consumer drive it: a tooltip whose text depends on data it has not fetched yet, or one that
   * should not appear on touch at all.
   */
  onOpenChange?: ((open: boolean) => void) | undefined;

  /**
   * How the tooltip reaches assistive technology.
   *
   * `tooltip` uses `aria-describedby`, which is correct when the tooltip *supplements* a control's own
   * name. `label` is for the case where the tooltip **is** the name — an icon button with no other
   * text — and uses `aria-label` instead, because a described-by does not replace a missing name.
   *
   * `aria-label` is applied only when `label` is a **string**. A `ReactNode` has no string form and
   * `String(node)` is `"[object Object]"`, which is a worse name than none; supply `aria-label`
   * yourself in that case.
   *
   * @default "tooltip"
   */
  describe?: "tooltip" | "label" | undefined;

  /** Merged onto the wrapper, never onto the surface. */
  className?: string | undefined;

  /** Inline styles for the wrapper. Used sparingly. */
  style?: CSSProperties | undefined;

  /** Forwarded to the wrapper. */
  ref?: Ref<HTMLSpanElement> | undefined;
}

export type TooltipProps = TooltipOwnProps &
  Omit<HTMLAttributes<HTMLSpanElement>, keyof TooltipOwnProps | "children">;
