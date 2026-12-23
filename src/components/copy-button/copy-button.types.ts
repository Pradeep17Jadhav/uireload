import type { ButtonHTMLAttributes, ReactNode, Ref } from "react";
import type { Size, Tone, Variant } from "../../foundations";
import type { Messages } from "../../i18n";
import type { PartClassNames } from "../../types";

/**
 * - `icon`: only the icon, beside the text it copies.
 * - `button`: the icon and a word.
 * - `field`: the text itself in a frame, with the button at its end.
 */
export type CopyButtonDisplay = "icon" | "button" | "field";

/** Inner parts of a copy button, for `classNames`. */
export type CopyButtonPart = "root" | "text" | "button" | "icon";

export interface CopyButtonOwnProps {
  /** The text to copy, or a function that gives it when the button is pressed. It may take a while. */
  value: string | (() => string | Promise<string>);
  /** What it looks like. @default "icon" */
  display?: CopyButtonDisplay | undefined;
  /** The word on the button, and its name when only the icon shows. "Copy" by default. */
  label?: string | undefined;
  /** What it says once the text is copied. "Copied" by default. */
  copiedLabel?: string | undefined;
  /** What `field` shows, when that is not the text it copies: a short form of a long link. */
  children?: ReactNode;
  /** How long it says that it copied, in milliseconds. @default 2000 */
  timeout?: number | undefined;
  /** Called with the text once it is copied. */
  onCopied?: ((text: string) => void) | undefined;
  /** Called when the browser did not copy, or `value` failed. */
  onCopyError?: ((error: unknown) => void) | undefined;
  /** How much weight it has. @default "ghost" */
  variant?: Variant | undefined;
  /** Colour, by meaning. @default "neutral" */
  tone?: Tone | undefined;
  /** Size of the component. @default "md" */
  size?: Size | undefined;
  /** Fills the width there is, with `field` and `button`. @default false */
  fullWidth?: boolean | undefined;
  /** Cannot be used, and is not sent with a form. @default false */
  disabled?: boolean | undefined;
  /** Replaces the built-in strings, for translation. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<CopyButtonPart> | undefined;
  /** Forwarded to the button. */
  ref?: Ref<HTMLButtonElement> | undefined;
}

export type CopyButtonProps = CopyButtonOwnProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof CopyButtonOwnProps | "type">;
