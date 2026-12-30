import type { HTMLAttributes, ReactNode, Ref } from "react";
import type { Size, Tone } from "../../foundations";
import type { Messages } from "../../i18n";
import type { PartClassNames } from "../../types";

/** Inner parts of a rating, for `classNames`. */
export type RatingPart = "root" | "control" | "item" | "empty" | "filled" | "value";

export interface RatingOwnProps {
  /** The rating, when you control it. `null` is no rating. */
  value?: number | null | undefined;
  /** The rating it starts with. @default null */
  defaultValue?: number | null | undefined;
  /** Called with the new rating, or `null` when it is cleared. */
  onValueChange?: ((value: number | null) => void) | undefined;
  /** Called with the rating under the pointer, and `null` when it leaves. */
  onHoverChange?: ((value: number | null) => void) | undefined;
  /** How many stars there are. @default 5 */
  max?: number | undefined;
  /** The smallest step that can be chosen, such as `0.5` for half stars. @default 1 */
  precision?: number | undefined;
  /** Only shows the rating. Any fraction is drawn as it is. @default false */
  readOnly?: boolean | undefined;
  /** Greys it out and stops changes. @default false */
  disabled?: boolean | undefined;
  /** Clears the rating when the chosen star is pressed again. @default true */
  clearable?: boolean | undefined;
  /** What is rated: "Delivery". The accessible name, unless a `FormField` gives one. */
  label?: string | undefined;
  /** The value as words. Read out, and shown with `showValue`. */
  getValueText?: ((value: number | null) => string) | undefined;
  /** Shows the value after the stars. @default false */
  showValue?: boolean | undefined;
  /** After the stars and the value, such as "(128)". */
  children?: ReactNode | undefined;
  /** Drawn for a full star. Pass a filled icon. */
  icon?: ReactNode | undefined;
  /** Drawn for an empty star. */
  emptyIcon?: ReactNode | undefined;
  /** Size of the stars. @default "md" */
  size?: Size | undefined;
  /** Colour of the full stars. @default "warning" */
  tone?: Tone | undefined;
  /** Name of the value in a form. */
  name?: string | undefined;
  /** Id of the form to send the value with, when the field is not inside it. */
  form?: string | undefined;
  /** Replaces the built-in strings, for translation. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<RatingPart> | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLSpanElement> | undefined;
}

export type RatingProps = RatingOwnProps &
  Omit<HTMLAttributes<HTMLSpanElement>, keyof RatingOwnProps>;
