/**
 * Button prop types.
 *
 * The reasoning behind each choice is in `README.md`.
 */

import type { ComponentPropsWithoutRef, ElementType, ReactNode, Ref } from "react";
import type { Shape, Size, Tone, Variant } from "../../foundations";
import type { PartClassNames, PartSlotProps } from "../../internal/slots";

/** Inner parts of a button, for `classNames` and `slotProps`. */
export type ButtonPart = "root" | "label" | "start-icon" | "end-icon" | "loading";

/**
 * Props specific to `Button`. Everything else comes from the native element.
 *
 * Deliberately absent, on purpose:
 *
 * - `color` — replaced by `tone`; there is no palette to key into.
 * - `component` / `asChild` — `as` covers the same need (render a router link, an anchor,
 *   any element) with one prop, the same one `Text` and `Tile` take.
 * - `loadingPosition` — repositioning the label around the indicator. The busy indicator
 *   is centred instead, which is
 *   what this does.
 * - `loadingDelay` — delay the `loading` flag in your own state instead.
 * - `disableElevation`, `disableRipple`, `disableFocusRipple` — Material machinery.
 *   Elevation and ripples are not part of this library's surface, and focus rings are
 *   never optional.
 */
export interface ButtonOwnProps {
  /**
   * Emphasis. `ghost` < `outline` < `solid`.
   *
   * @default "outline"
   */
  variant?: Variant | undefined;

  /**
   * Intent. Orthogonal to `variant`, so every tone exists at every emphasis level.
   *
   * @default "neutral"
   */
  tone?: Tone | undefined;

  /**
   * Size.
   *
   * @default "md"
   */
  size?: Size | undefined;

  /** Corners of the button. `pill` is round at the ends. @default "rounded" */
  shape?: Shape | undefined;

  /**
   * Not actionable, and out of the tab order.
   *
   * Rendered with the native `disabled` attribute, so assistive technology agrees
   * with the visual state without an extra `aria-disabled`.
   *
   * @default false
   */
  disabled?: boolean | undefined;

  /**
   * Shows a busy indicator and blocks interaction.
   *
   * The accessible name is preserved, so a loading button still announces what it is
   * doing. The indicator's wrapper is always in the DOM and toggled with CSS, because
   * conditionally inserting it crashes Google Translate.
   *
   * @default false
   */
  loading?: boolean | undefined;

  /**
   * Replaces the default busy indicator.
   *
   * Rendered with `aria-hidden`, since the button's own name already conveys the
   * state. Must be decorative.
   */
  loadingIndicator?: ReactNode | undefined;

  /** Words in place of the label while it is `loading`, such as "Saving", with the indicator beside them. */
  loadingText?: ReactNode | undefined;

  /**
   * Element placed before the label.
   *
   * Sized by the component via `--uir-icon-size-*`; it inherits the label's colour.
   */
  startIcon?: ReactNode | undefined;

  /**
   * Element placed after the label.
   *
   * A trailing icon on a label-less button is meaningless, so it is not supported.
   */
  endIcon?: ReactNode | undefined;

  /** Fills the width of the containing block. @default false */
  fullWidth?: boolean | undefined;

  /** Merged onto the root element. */
  className?: string | undefined;

  /** Extra class names per inner part, next to the stable `uir-button__<part>` classes. */
  classNames?: PartClassNames<ButtonPart> | undefined;

  /** Native attributes per inner part. */
  slotProps?: PartSlotProps<ButtonPart> | undefined;

  /**
   * A URL. Renders an `<a>` unless `as` names another element, so a link that looks like a
   * button is still a link to assistive technology and to the browser's own link handling.
   */
  href?: string | undefined;

  /** Forwarded to the root element. */
  ref?: Ref<HTMLButtonElement> | undefined;
}

/**
 * `type` is constrained to the three values a button can have, rather than left as
 * `string`. This is a real narrowing: a typo becomes a type
 * error instead of an inert attribute.
 */
export type ButtonType = "button" | "submit" | "reset";

/**
 * Button props, polymorphic over the rendered element.
 *
 * `as` renders the button as any element or component — `as={RouterLink} href="/x"` — and
 * the props of that element are accepted alongside the button's own. A non-`<button>` root
 * is disabled with `aria-disabled`, kept out of the tab order, and has its activation
 * suppressed, because only a native button has a `disabled` attribute that does all three.
 */
export type ButtonProps<C extends ElementType = "button"> = ButtonOwnProps & {
  /** The element or component to render. Defaults to `<button>`, or `<a>` when `href` is set. */
  as?: C | undefined;
  /** Defaults to `"button"` so a button inside a form does not submit it. */
  type?: ButtonType | undefined;
} & Omit<ComponentPropsWithoutRef<C>, keyof ButtonOwnProps | "as" | "type">;
