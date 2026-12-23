import type { ErrorInfo, HTMLAttributes, ReactNode, Ref } from "react";
import type { Size, Tone } from "../../foundations";
import type { Messages } from "../../i18n";
import type { PartClassNames } from "../../types";

/** What a `fallback` of your own gets. */
export interface ErrorBoundaryFallbackProps {
  /** What was thrown. */
  error: unknown;
  /** Clears the error and draws the content again. */
  reset: () => void;
}

/** Inner parts of an error boundary, for `classNames`. */
export type ErrorBoundaryPart = "root" | "actions" | "retry" | "details" | "report";

export interface ErrorBoundaryOwnProps {
  /** The part of the page that is watched. */
  children?: ReactNode;
  /** Shown in place of the message. A function gets the error, and `reset` to try again. */
  fallback?: ReactNode | ((props: ErrorBoundaryFallbackProps) => ReactNode);
  /** Called once for each error, with where it was. For your error reports. */
  onError?: ((error: unknown, info: ErrorInfo) => void) | undefined;
  /** Called by "Try again", before the content is drawn again. For clearing what went wrong. */
  onReset?: (() => void) | undefined;
  /** Tries again by itself when one of these changes, such as the address of the page. */
  resetKeys?: readonly unknown[] | undefined;
  /**
   * `block` stands in the page in a frame, `inline` is one line for a small place, and `page` fills the
   * height there is.
   *
   * @default "block"
   */
  display?: "block" | "inline" | "page" | undefined;
  /** What happened. "Something went wrong" by default. */
  title?: ReactNode;
  /** What to do about it. `null` for nothing. */
  description?: ReactNode;
  /** An icon in place of the warning sign. `null` for none. */
  icon?: ReactNode;
  /** Words on the button. "Try again" by default. */
  retryLabel?: string | undefined;
  /** Whether there is a button to try again. @default true */
  retry?: boolean | undefined;
  /** More buttons beside it, such as a link to the start page. */
  actions?: ReactNode;
  /** Shows the error itself, to open and copy. For developers, and never for customers. @default false */
  showDetails?: boolean | undefined;
  /** Colour of the icon and the button. @default "danger" */
  tone?: Tone | undefined;
  /** Size of the component. @default "md" */
  size?: Size | undefined;
  /** Replaces the built-in strings, for translation. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<ErrorBoundaryPart> | undefined;
  /** Forwarded to the message. There is no element while all is well. */
  ref?: Ref<HTMLDivElement> | undefined;
}

export type ErrorBoundaryProps = ErrorBoundaryOwnProps &
  Omit<HTMLAttributes<HTMLDivElement>, keyof ErrorBoundaryOwnProps>;
