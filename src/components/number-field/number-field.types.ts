import type { InputHTMLAttributes, ReactNode, Ref } from "react";
import type { Messages } from "../../i18n";
import type { Size, Tone, FieldStatus } from "../../foundations";
import type { PartClassNames, PartSlotProps } from "../../types";

/** Inner parts of a number field, for `classNames` and `slotProps`. */
export type NumberFieldPart =
  | "root"
  | "label"
  | "control"
  | "input"
  | "helper"
  | "start-adornment"
  | "end-adornment"
  | "decrement"
  | "increment";

export interface NumberFieldOwnProps {
  /** The number, when controlled. `null` when the field is empty. */
  value?: number | null | undefined;
  /** The number to start with, when uncontrolled. */
  defaultValue?: number | null | undefined;
  /** Called with the number when it changes, or `null` when the field is emptied. */
  onValueChange?: ((value: number | null) => void) | undefined;
  /** Lowest number allowed. */
  min?: number | undefined;
  /** Highest number allowed. */
  max?: number | undefined;
  /** How much a button or an arrow key adds or takes away. @default 1 */
  step?: number | undefined;
  /** How much Page Up, Page Down and Shift with an arrow key change it. Ten steps by default. */
  largeStep?: number | undefined;
  /** Rounds a typed number to the nearest `step`, counted from `min`. @default false */
  snapToStep?: boolean | undefined;
  /** Most decimal places kept. Taken from `format` or `step` when left out. */
  precision?: number | undefined;
  /**
   * How the number is written when the field is not being edited, such as
   * `{ style: "currency", currency: "INR" }` or `{ style: "unit", unit: "kilogram" }`.
   */
  format?: Intl.NumberFormatOptions | undefined;
  /** Locale for the separators and the format. The browser's by default. */
  locale?: string | undefined;
  /**
   * Keeps the number within `min` and `max` when the field loses focus. With `false`, a number out of
   * range stays and is marked invalid. @default true
   */
  clamp?: boolean | undefined;
  /** Where the buttons go: `stacked` at the end, `split` on both sides, or `none`. @default "stacked" */
  controls?: "stacked" | "split" | "none" | undefined;
  /** Lets the mouse wheel change the number while the field has focus. @default false */
  changeOnWheel?: boolean | undefined;
  /** Selects the text when the field gets focus, so that typing replaces it. @default false */
  selectOnFocus?: boolean | undefined;
  /** Where the number sits in the field. @default "start" */
  align?: "start" | "center" | "end" | undefined;
  /** Visible label. */
  label?: ReactNode | undefined;
  /**
   * Puts the label inside the box, where a placeholder would be, and moves it up onto the edge once there
   * is a value or the field is in use. As `Textbox` does with `variant="outline"`.
   *
   * @default false
   */
  floatingLabel?: boolean | undefined;
  /** Help or error text under the field. */
  helperText?: ReactNode | undefined;
  /** Marks the field as having a problem. @default false */
  invalid?: boolean | undefined;
  /**
   * Something to say about the value that is not an error: `warning`, `success` or `info`. Put the reason in
   * `helperText`. `invalid` goes before it.
   */
  status?: FieldStatus | undefined;
  /** Decorative content before the number, such as an icon. */
  startAdornment?: ReactNode | undefined;
  /** Decorative content after the number, such as a unit. */
  endAdornment?: ReactNode | undefined;
  /** Colour of the focus ring. @default "primary" */
  tone?: Tone | undefined;
  /** Size of the field. @default "md" */
  size?: Size | undefined;
  /** Fills the width of the container. @default false */
  fullWidth?: boolean | undefined;
  /** Submits the plain number under this name, without separators or units. */
  name?: string | undefined;
  /** Replaces the built-in strings, by key. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<NumberFieldPart> | undefined;
  /** Extra props per inner part. */
  slotProps?: PartSlotProps<NumberFieldPart> | undefined;
  /** Forwarded to the `<input>`. */
  ref?: Ref<HTMLInputElement> | undefined;
}

export type NumberFieldProps = NumberFieldOwnProps &
  Omit<InputHTMLAttributes<HTMLInputElement>, keyof NumberFieldOwnProps | "type" | "children">;
