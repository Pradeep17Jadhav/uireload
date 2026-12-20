import type { CSSProperties, InputHTMLAttributes, ReactNode, Ref } from "react";
import type { Size } from "../../foundations";
import type { PartClassNames, PartSlotProps } from "../../types";

export type DateFieldPart =
  "root" | "label" | "control" | "input" | "button" | "helper" | "popup" | "calendar";

export type DateFieldView = "day" | "month" | "year";

export interface DateFieldOwnProps {
  /** Controlled value: `YYYY-MM-DD` (or `YYYY-MM` for months). `null` or `""` is empty. */
  value?: string | null | undefined;
  /** Uncontrolled initial value. */
  defaultValue?: string | null | undefined;
  /**
   * Called with the new ISO value whenever a complete, valid, in-range date is typed or
   * picked, and with `null` when the field is emptied.
   */
  onChange?: ((value: string | null) => void) | undefined;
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
  label?: ReactNode | undefined;
  helperText?: ReactNode | undefined;
  /** Message for text that is not a date. Defaults to the localised "Enter a date as …". */
  invalidDateText?: ReactNode | undefined;
  invalid?: boolean | undefined;
  size?: Size | undefined;
  fullWidth?: boolean | undefined;
  classNames?: PartClassNames<DateFieldPart> | undefined;
  slotProps?: PartSlotProps<DateFieldPart> | undefined;
  className?: string | undefined;
  style?: CSSProperties | undefined;
  ref?: Ref<HTMLInputElement> | undefined;
}

export type DateFieldProps = DateFieldOwnProps &
  Omit<
    InputHTMLAttributes<HTMLInputElement>,
    keyof DateFieldOwnProps | "type" | "min" | "max" | "children"
  >;
