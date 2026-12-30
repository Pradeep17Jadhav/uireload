import type { InputHTMLAttributes, ReactNode, Ref } from "react";
import type { FieldStatus, Size, Tone } from "../../foundations";
import type { Messages } from "../../i18n";
import type { PartClassNames, PartSlotProps } from "../../types";

/** `outline` boxes with a frame, `soft` boxes with a ground and no frame (`filled` is its older name), or a line under each letter. */
export type OneTimeCodeFieldVariant = "outline" | "soft" | "filled" | "underline";

/** Inner parts of a one-time code field, for `classNames` and `slotProps`. */
export type OneTimeCodeFieldPart =
  "root" | "label" | "control" | "input" | "box" | "separator" | "helper";

export interface OneTimeCodeFieldOwnProps {
  /** How many letters or digits the code has. @default 6 */
  length?: number | undefined;
  /** What has been typed, when controlled. */
  value?: string | undefined;
  /** What it starts with, when uncontrolled. */
  defaultValue?: string | undefined;
  /** Called with what has been typed so far. */
  onValueChange?: ((value: string) => void) | undefined;
  /** Called with the code when the last box is filled. */
  onComplete?: ((value: string) => void) | undefined;
  /** Sends the form around it when the last box is filled. @default false */
  submitOnComplete?: boolean | undefined;
  /**
   * What can be typed: digits, or letters and digits. Everything else is left out, so a code can be pasted
   * with its spaces and dashes. Give a function to keep the letters you want.
   *
   * @default "digits"
   */
  allowed?: "digits" | "letters-and-digits" | ((letter: string) => boolean) | undefined;
  /** Turns letters into capitals. @default false */
  uppercase?: boolean | undefined;
  /** Shows a dot, or a sign of your own, in place of each letter. @default false */
  mask?: boolean | string | undefined;
  /** How the boxes are grouped: `[3, 3]` puts a gap after the third. */
  groups?: readonly number[] | undefined;
  /** What stands between the groups. A short line by default. */
  separator?: ReactNode | undefined;
  /** Shown in the boxes that are still empty. */
  placeholder?: string | undefined;
  /** Text above the boxes. */
  label?: ReactNode | undefined;
  /** Text under the boxes: where the code was sent, or what is wrong. */
  helperText?: ReactNode | undefined;
  /** The code is not accepted. The boxes shake once. Say why in `helperText`. @default false */
  invalid?: boolean | undefined;
  /** Something to say about the code that is not an error. `invalid` goes before it. */
  status?: FieldStatus | undefined;
  /** What the boxes look like. @default "outline" */
  variant?: OneTimeCodeFieldVariant | undefined;
  /** Colour, by meaning. @default "primary" */
  tone?: Tone | undefined;
  /** Size of the component. @default "md" */
  size?: Size | undefined;
  /** Spreads the boxes over the width there is. @default false */
  fullWidth?: boolean | undefined;
  /** Replaces the built-in strings, for translation. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<OneTimeCodeFieldPart> | undefined;
  /** Native attributes per inner part. */
  slotProps?: PartSlotProps<OneTimeCodeFieldPart> | undefined;
  /** Forwarded to the `<input>`. */
  ref?: Ref<HTMLInputElement> | undefined;
}

export type OneTimeCodeFieldProps = OneTimeCodeFieldOwnProps &
  Omit<
    InputHTMLAttributes<HTMLInputElement>,
    keyof OneTimeCodeFieldOwnProps | "type" | "maxLength" | "children"
  >;
