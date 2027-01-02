import type { CSSProperties, InputHTMLAttributes, ReactNode, Ref } from "react";
import type { Size, FieldStatus } from "../../foundations";
import type { CalendarMark } from "../../internal/calendar-panel";
import type { Messages } from "../../i18n";
import type { PartClassNames, PartSlotProps } from "../../types";

/** Inner parts of a date and time field, for `classNames` and `slotProps`. */
export type DateTimeFieldPart =
  | "root"
  | "label"
  | "control"
  | "input"
  | "button"
  | "clear"
  | "helper"
  | "popup"
  | "picker"
  | "calendar"
  | "time"
  | "presets"
  | "preset"
  | "footer";

/** A quick choice under the calendar. */
export interface DateTimeFieldPreset {
  /** The text of the button: "Tomorrow morning". */
  label: string;
  /**
   * The moment, `YYYY-MM-DDTHH:mm`, or a function that works it out. It runs each time the open calendar is
   * drawn, to show what can be chosen, and when the button is pressed. A date alone gets `defaultTime`.
   */
  value: string | (() => string);
}

export interface DateTimeFieldOwnProps {
  /** The date and time as `"YYYY-MM-DDTHH:mm"`, with `:ss` when `seconds` is set. `null` is empty. */
  value?: string | null | undefined;
  /** What to start with, when the field keeps its own value. @default null */
  defaultValue?: string | null | undefined;
  /** Called with the new value, or `null` when the field is cleared. Not called for unfinished text. */
  onValueChange?: ((value: string | null) => void) | undefined;
  /** How the date is shown and typed: `YYYY`, `MM`, `DD`, `MMM` and so on. @default "DD/MM/YYYY" */
  format?: string | undefined;
  /** Shows a 12-hour clock with AM and PM. Follows `locale`, and is off without one. */
  hour12?: boolean | undefined;
  /** Adds seconds to the field and its value. @default false */
  seconds?: boolean | undefined;
  /** Minutes between two choices in the picker. Any minute can be typed. @default 5 */
  minuteStep?: number | undefined;
  /** The earliest moment allowed: `"2026-03-01T09:00"`, or a date alone for the start of that day. */
  min?: string | undefined;
  /** The latest moment allowed: `"2026-03-31T18:00"`, or a date alone for the end of that day. */
  max?: string | undefined;
  /** The time given to a day that is picked while the field is empty. @default "09:00" */
  defaultTime?: string | undefined;
  /** Days that mean something, such as holidays, with a dot or a colour in the calendar. */
  marks?: readonly CalendarMark[] | undefined;
  /** Draws something short under the number of a day, such as its price. The day is `YYYY-MM-DD`. */
  renderDay?: ((date: string) => ReactNode) | undefined;
  /** Quick choices under the calendar, such as "Tomorrow morning". */
  presets?: readonly DateTimeFieldPreset[] | undefined;
  /** Writes the number of each week before its days. @default false */
  showWeekNumbers?: boolean | undefined;
  /** Turns single days off. It gets the date as `"YYYY-MM-DD"`. */
  shouldDisableDate?: ((date: string) => boolean) | undefined;
  /** Language of the calendar, of AM and PM, and of the clock when `hour12` is not set. */
  locale?: string | undefined;
  /** First day of the week, where 0 is Sunday. Follows `locale` when left out. */
  weekStartsOn?: number | undefined;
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
   * Called when what is typed stops being a date and time that can be chosen, once the field is left or
   * Enter is pressed, and again when that is over. `onValueChange` says nothing then, and the value stays
   * what it was, so a form that saves it should wait. `text` is what stands in the field.
   */
  onInvalidChange?: ((invalid: boolean, text: string) => void) | undefined;
  /** Shown when the text is not a date and time, or not an allowed one. */
  invalidText?: ReactNode | undefined;
  /** Marks the field as wrong. @default false */
  invalid?: boolean | undefined;
  /**
   * Something to say about the value that is not an error: `warning`, `success` or `info`. Put the reason in
   * `helperText`. `invalid` goes before it.
   */
  status?: FieldStatus | undefined;
  /** Height and text size. @default "md" */
  size?: Size | undefined;
  /** Adds a button that empties the field while it has a moment. @default false */
  clearable?: boolean | undefined;
  /** Fills the width. @default false */
  fullWidth?: boolean | undefined;
  /** Name in a form. The value sent is the `"YYYY-MM-DDTHH:mm"` one. */
  name?: string | undefined;
  /** Replaces the built-in strings, for translation. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<DateTimeFieldPart> | undefined;
  /** Native attributes per inner part. */
  slotProps?: PartSlotProps<DateTimeFieldPart> | undefined;
  /** Merged onto the root. */
  className?: string | undefined;
  /** Inline styles for the root. */
  style?: CSSProperties | undefined;
  /** Forwarded to the input, which also takes every native input attribute. */
  ref?: Ref<HTMLInputElement> | undefined;
}

export type DateTimeFieldProps = DateTimeFieldOwnProps &
  Omit<InputHTMLAttributes<HTMLInputElement>, keyof DateTimeFieldOwnProps | "type" | "onChange">;
