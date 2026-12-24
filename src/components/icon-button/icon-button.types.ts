/**
 * IconButton prop types.
 *
 * Reconciliation in `README.md`.
 */

import type { ComponentPropsWithoutRef, ElementType, ReactNode, Ref } from "react";
import type { Shape, Size, Tone, Variant } from "../../foundations";

/**
 * Props specific to `IconButton`.
 *
 * `variant` and `tone` are inherited unchanged from `Button`. `edge` is a Material
 * kept because it has no equivalent that a consumer could write for themselves
 * without duplicating the negative-margin rule.
 */
export interface IconButtonOwnProps {
  /**
   * Emphasis. Same ladder as `Button`.
   *
   * @default "ghost"
   */
  variant?: Variant | undefined;

  /**
   * Intent. Same ladder as `Button`.
   *
   * @default "neutral"
   */
  tone?: Tone | undefined;

  /**
   * Size. Drives both the control box and the icon inside it.
   *
   * @default "md"
   */
  size?: Size | undefined;

  /** Corners of the button. `pill` is a circle. @default "rounded" */
  shape?: Shape | undefined;

  /** Not actionable, and out of the tab order. @default false */
  disabled?: boolean | undefined;

  /** Shows a busy indicator and blocks interaction. @default false */
  loading?: boolean | undefined;

  /**
   * Replaces the default busy indicator. Must be decorative; the wrapper is
   * `aria-hidden`.
   */
  loadingIndicator?: ReactNode | undefined;

  /**
   * Removes padding on one inline edge and pulls the control out by the same amount,
   * so a row of icon buttons aligns their icons with the content beside them.
   *
   * Uses logical `start` / `end`, so it mirrors correctly in RTL.
   *
   * @default false
   */
  edge?: "start" | "end" | false | undefined;

  /** Merged onto the root element. */
  className?: string | undefined;

  /** Forwarded to the root `<button>`. */
  ref?: Ref<HTMLButtonElement> | undefined;

  /** A URL. Renders an `<a>` unless `as` names another element. */
  href?: string | undefined;
}

/**
 * IconButton props, polymorphic over the rendered element exactly as `ButtonProps` is:
 * `<IconButton as={RouterLink} href="/settings" aria-label="Settings">`.
 */
export type IconButtonProps<C extends ElementType = "button"> = IconButtonOwnProps & {
  /** The element or component to render. Defaults to `<button>`, or `<a>` when `href` is set. */
  as?: C | undefined;
  /**
   * Defaults to `"button"`.
   *
   * Present for parity with `Button`. There is no label, so `submit` is only meaningful when
   * the consumer also sets `aria-label`.
   *
   * @default "button"
   */
  type?: "button" | "submit" | "reset" | undefined;
} & Omit<ComponentPropsWithoutRef<C>, keyof IconButtonOwnProps | "as" | "type">;
