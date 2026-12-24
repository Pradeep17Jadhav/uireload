import type { DateFieldProps } from "../date-field";

/**
 * `MonthPicker` takes every `DateField` prop except `granularity` and the ones about days. Values are `YYYY-MM`,
 * the display defaults to `MMMM YYYY`, and the popup is a month grid with a year view.
 */
export type MonthPickerProps = Omit<
  DateFieldProps,
  "granularity" | "renderDay" | "showWeekNumbers"
>;
