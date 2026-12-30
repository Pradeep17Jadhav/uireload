import type { CSSProperties, InputHTMLAttributes, ReactNode, Ref } from "react";
import type { Size, FieldStatus } from "../../foundations";
import type { Messages } from "../../i18n";
import type { PartClassNames, PartSlotProps } from "../../types";

/** Inner parts of a time field, for `classNames` and `slotProps`. */
export type TimeFieldPart =
  "root" | "label" | "control" | "input" | "button" | "clear" | "helper" | "popup" | "time";

export interface TimeFieldOwnProps {
  /** The time as `"HH:mm"`, or `"HH:mm:ss"` with `seconds`, always on a 24-hour clock. `null` is empty. */
  value?: string | null | undefined;
  /** The time to start with, when the field keeps its own value. @default null */
  defaultValue?: string | null | undefined;
  /** Called with the new time, or `null` when the field is cleared. Not called for unfinished text. */
  onValueChange?: ((value: string | null) => void) | undefined;
  /** Shows a 12-hour clock with AM and PM. Follows `locale`, and is off without one. */
  hour12?: boolean | undefined;
  /** Adds seconds to the field and its value. @default false */
  seconds?: boolean | undefined;
  /** Minutes between two choices in the picker. Any minute can be typed. @default 5 */
  minuteStep?: number | undefined;
  /** The earliest time allowed. */
  min?: string | undefined;
  /** The latest time allowed. */
  max?: string | undefined;

  /** Times that cannot be chosen, such as those already booked. Gets each time as `"HH:mm"`. */
  shouldDisableTime?: ((time: string) => boolean) | undefined;
  /** Where the picker starts while the field is empty, such as `"09:00"`. */
  openTo?: string | undefined;
  /** Language of AM and PM, and of the clock when `hour12` is not set: `"en-US"`. */
  locale?: string | undefined;
  /** The field's label. */
  label?: ReactNode | undefined;
  /**
   * Puts the label inside the box, where a placeholder would be, and moves it up onto the edge once there
   * is a value or the field is in use. As `Textbox` does with `variant="outline"`.
   *
   * @default false
   */
  floatingLabel?: boolean | undefined;
  /** Help under the field. */
  helperText?: ReactNode | undefined;
  /**
   * Called when what is typed stops being a time that can be chosen, once the field is left or
   * Enter is pressed, and again when that is over. `onValueChange` says nothing then, and the value stays
   * what it was, so a form that saves it should wait. `text` is what stands in the field.
   */
  onInvalidChange?: ((invalid: boolean, text: string) => void) | undefined;
  /** Shown when the text is not a time, or not an allowed one. */
  invalidTimeText?: ReactNode | undefined;
  /** Marks the field as wrong. @default false */
  invalid?: boolean | undefined;
  /**
   * Something to say about the value that is not an error: `warning`, `success` or `info`. Put the reason in
   * `helperText`. `invalid` goes before it.
   */
  status?: FieldStatus | undefined;
  /** Height and text size. @default "md" */
  size?: Size | undefined;
  /** Adds a button that empties the field while it has a time. @default false */
  clearable?: boolean | undefined;
  /** Fills the width. @default false */
  fullWidth?: boolean | undefined;
  /** Name in a form. The value sent is the `"HH:mm"` one. */
  name?: string | undefined;
  /** Replaces the built-in strings, for translation. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<TimeFieldPart> | undefined;
  /** Native attributes per inner part. */
  slotProps?: PartSlotProps<TimeFieldPart> | undefined;
  /** Merged onto the root. */
  className?: string | undefined;
  /** Inline styles for the root. */
  style?: CSSProperties | undefined;
  /** Forwarded to the input, which also takes every native input attribute. */
  ref?: Ref<HTMLInputElement> | undefined;
}

export type TimeFieldProps = TimeFieldOwnProps &
  Omit<InputHTMLAttributes<HTMLInputElement>, keyof TimeFieldOwnProps | "type" | "onChange">;
