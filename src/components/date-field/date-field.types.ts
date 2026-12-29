import type { CSSProperties, InputHTMLAttributes, ReactNode, Ref } from "react";
import type { Size, FieldStatus } from "../../foundations";
import type { PartClassNames, PartSlotProps } from "../../types";
import type { CalendarMark } from "../../internal/calendar-panel";
import type { Messages } from "../../i18n";

export type DateFieldPart =
  | "root"
  | "label"
  | "control"
  | "input"
  | "button"
  | "helper"
  | "popup"
  | "calendar"
  | "clear"
  | "presets";

export type DateFieldView = "day" | "month" | "year";

/** A quick choice under the calendar. */
export interface DateFieldPreset {
  /** The text of the button: "Tomorrow". */
  label: string;
  /** The date, `YYYY-MM-DD` (or `YYYY-MM` for months), or a function that works it out when it is needed. */
  date: string | (() => string);
}

export interface DateFieldOwnProps {
  /** Controlled value: `YYYY-MM-DD` (or `YYYY-MM` for months). `null` or `""` is empty. */
  value?: string | null | undefined;
  /** Uncontrolled initial value. @default null */
  defaultValue?: string | null | undefined;
  /**
   * Called with the new ISO value whenever a complete, valid, in-range date is typed or
   * picked, and with `null` when the field is emptied.
   */
  onValueChange?: ((value: string | null) => void) | undefined;
  /**
   * Display and typing pattern: `DD`, `D`, `MM`, `M`, `MMM`, `MMMM`, `YYYY`, `YY`.
   * @default "DD/MM/YYYY" (or "MMMM YYYY" for months)
   */
  format?: string | undefined;
  /** Pick a day or a month. `MonthPicker` is this field with `month`. @default "day" */
  granularity?: "day" | "month" | undefined;
  /** Earliest allowed value, ISO. */
  min?: string | undefined;
  /** Latest allowed value, ISO. A `YYYY-MM` bound includes that whole month. */
  max?: string | undefined;
  /** Days that mean something, such as holidays, with a dot or a colour in the calendar. */
  marks?: readonly CalendarMark[] | undefined;

  /** Draws something short under the number of a day, such as its price. The day is `YYYY-MM-DD`. */
  renderDay?: ((date: string) => ReactNode) | undefined;

  /** Quick choices under the calendar, such as "Today", "Tomorrow" or "In a week". */
  presets?: readonly DateFieldPreset[] | undefined;

  /** Writes the number of each week before its days. @default false */
  showWeekNumbers?: boolean | undefined;

  /** Adds a button that empties the field while it has a date. @default false */
  clearable?: boolean | undefined;
  /** Disable individual days, given as `YYYY-MM-DD`. */
  shouldDisableDate?: ((date: string) => boolean) | undefined;
  /** BCP 47 locale for month and weekday names. */
  locale?: string | undefined;
  /** 0 is Sunday. Defaults to the locale's week start. */
  weekStartsOn?: number | undefined;
  /** The calendar view to open on. */
  openTo?: DateFieldView | undefined;
  /** Close the popup after a pick. @default true */
  closeOnSelect?: boolean | undefined;
  /** Visible label above the control. */
  label?: ReactNode | undefined;
  /**
   * Puts the label inside the box, where a placeholder would be, and moves it up onto the edge once there
   * is a value or the field is in use. As `Textbox` does with `variant="outlined"`.
   *
   * @default false
   */
  floatingLabel?: boolean | undefined;
  /** Help or error text under the control, announced with it. */
  helperText?: ReactNode | undefined;
  /**
   * Called when what is typed stops being a date that can be chosen, once the field is left or
   * Enter is pressed, and again when that is over. `onValueChange` says nothing then, and the value stays
   * what it was, so a form that saves it should wait. `text` is what stands in the field.
   */
  onInvalidChange?: ((invalid: boolean, text: string) => void) | undefined;
  /** Message for text that is not a date. Defaults to the localised "Enter a date as …". */
  invalidDateText?: ReactNode | undefined;
  /** The value failed validation: danger colors and `aria-invalid`. Put the reason in `helperText`. @default false */
  invalid?: boolean | undefined;
  /**
   * Something to say about the value that is not an error: `warning`, `success` or `info`. Put the reason in
   * `helperText`. `invalid` goes before it.
   */
  status?: FieldStatus | undefined;
  /** Control size. @default "md" */
  size?: Size | undefined;
  /** Fills the width of the containing block. @default false */
  fullWidth?: boolean | undefined;
  /** Replaces the built-in strings, for translation. `UIReloadConfigProvider` sets them for the whole app. */
  messages?: Messages | undefined;
  /** Extra class names per inner part, next to the stable `uir-*__<part>` classes. */
  classNames?: PartClassNames<DateFieldPart> | undefined;
  /** Native attributes per inner part. */
  slotProps?: PartSlotProps<DateFieldPart> | undefined;
  /** Merged onto the root element. */
  className?: string | undefined;
  /** Inline styles for the root element. */
  style?: CSSProperties | undefined;
  /** Forwarded to the `<input>`. */
  ref?: Ref<HTMLInputElement> | undefined;
}

export type DateFieldProps = DateFieldOwnProps &
  Omit<
    InputHTMLAttributes<HTMLInputElement>,
    keyof DateFieldOwnProps | "onChange" | "type" | "min" | "max" | "children"
  >;
