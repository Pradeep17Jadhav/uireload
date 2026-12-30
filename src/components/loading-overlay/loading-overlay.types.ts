import type { HTMLAttributes, ReactNode, Ref } from "react";
import type { Size, Tone } from "../../foundations";
import type { Messages } from "../../i18n";
import type { PartClassNames, PartSlotProps } from "../../types";

/** What turns: a spinner, three dots, or a line along the top. A ring takes its place once `progress` is known. */

/** Inner parts of a loading overlay, for `classNames` and `slotProps`. */
export type LoadingOverlayPart =
  "root" | "content" | "cover" | "panel" | "indicator" | "label" | "description" | "cancel";

export interface LoadingOverlayOwnProps {
  /** Covers the content. @default true */
  loading?: boolean | undefined;
  /** What is covered. */
  children?: ReactNode;
  /** Covers the whole page. The page behind it does not scroll and cannot be used. @default false */
  fullPage?: boolean | undefined;
  /** What it says. "Loading" by default, for screen readers only. */
  label?: ReactNode | undefined;
  /** A second line, such as how long it will take. */
  description?: ReactNode | undefined;
  /**
   * What turns: `"spinner"`, `"bar"` for a line along the top, any `variant` of `Spinner` such as `"comet"`, or
   * an element of your own.
   *
   * @default "spinner"
   */
  indicator?: ReactNode | undefined;
  /** How far it is, from 0 to 100. */
  progress?: number | undefined;
  /**
   * What is done to the content behind it: `fade` makes it pale, `blur` out of focus, `dim` dark, and
   * `hide` covers it.
   *
   * @default "fade"
   */
  backdrop?: "fade" | "blur" | "dim" | "hide" | undefined;
  /** Puts the indicator and the text on a small card. @default false */
  panel?: boolean | undefined;
  /** Where the indicator is. It stays in view while a long content scrolls. @default "center" */
  position?: "start" | "center" | undefined;
  /** Waits this long before it shows, in milliseconds, so that quick work does not flash. @default 0 */
  delay?: number | undefined;
  /** Stays at least this long once it shows, in milliseconds, for the same reason. @default 0 */
  minDuration?: number | undefined;
  /** Shows a button to stop, and calls this. Escape does it as well over a whole page. */
  onCancel?: (() => void) | undefined;
  /** Text of that button. "Cancel" by default. */
  cancelLabel?: ReactNode | undefined;
  /** Colour, by meaning. @default "primary" */
  tone?: Tone | undefined;
  /** Size of the component. @default "md" */
  size?: Size | undefined;
  /** Replaces the built-in strings, for translation. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<LoadingOverlayPart> | undefined;
  /** Native attributes per inner part. */
  slotProps?: PartSlotProps<LoadingOverlayPart> | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLDivElement> | undefined;
}

export type LoadingOverlayProps = LoadingOverlayOwnProps &
  Omit<HTMLAttributes<HTMLDivElement>, keyof LoadingOverlayOwnProps>;
