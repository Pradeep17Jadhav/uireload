import type { HTMLAttributes, ReactNode, Ref } from "react";
import type { CalendarMark } from "../../internal/calendar-panel";
import type { Messages } from "../../i18n";
import type { Size, FieldStatus } from "../../foundations";
import type { PartClassNames, PartSlotProps } from "../../types";

/** Two ISO dates, `YYYY-MM-DD`, both included. */
export interface DateRange {
  /** First day, as an ISO date such as `"2026-03-09"`. */
  start: string;
  /** Last day, as an ISO date. It is part of the range. */
  end: string;
}

/** What stands in the two inputs, as it is written there. */
export interface DateRangeText {
  /** The text of the first input. Empty when there is none. */
  start: string;
  /** The text of the second input. Empty when there is none. */
  end: string;
}

/** A named range offered beside the calendar. */
export interface DateRangePreset {
  /** The button's text, such as "Last 7 days". */
  label: ReactNode;
  /**
   * The range, or a function that works it out, so that "today" is today. It runs each time the open calendar
   * is drawn, and when the button is pressed.
   */
  range: DateRange | (() => DateRange);
  /** What it is called in `defaultPreset` and `onPresetChange`. The label is used when it is text. */
  id?: string | undefined;
}

/** Inner parts of a date range field, for `classNames` and `slotProps`. */
export type DateRangeFieldPart =
  | "root"
  | "label"
  | "control"
  | "input"
  | "separator"
  | "chosen"
  | "clear"
  | "button"
  | "helper"
  | "popup"
  | "presets"
  | "preset"
  | "calendar"
  | "footer"
  | "summary";

export interface DateRangeFieldOwnProps {
  /** The range, when controlled. `null` for none. */
  value?: DateRange | null | undefined;
  /** The range to start with, when uncontrolled. */
  defaultValue?: DateRange | null | undefined;
  /** Called with a complete, valid range, or `null` when it is cleared. Never with half a range. */
  onValueChange?: ((value: DateRange | null) => void) | undefined;
  /**
   * Called when the dates in the field stop being a range that can be used, and again when that is over. That
   * is a text that is no date, once the input is left or Enter is pressed, or two dates that break `min`,
   * `max`, the length or the order. `onValueChange` says nothing then, and the value stays what it was, so a
   * form that saves it should wait. `text` is what stands in the two inputs.
   */
  onInvalidChange?: ((invalid: boolean, text: DateRangeText) => void) | undefined;
  /** How dates are written, from `YYYY`, `MM`, `MMM`, `DD` and the like. @default "DD/MM/YYYY" */
  format?: string | undefined;
  /** Earliest date allowed, as `YYYY-MM-DD`. */
  min?: string | undefined;
  /** Latest date allowed, as `YYYY-MM-DD`. */
  max?: string | undefined;

  /** What the length counts. With `nights` the last day is not used, so it may be a day that `shouldDisableDate` turns off, as at a hotel. @default "days" */
  rangeUnit?: "days" | "nights" | undefined;
  /** Fewest days in the range, counting both ends. */
  minDays?: number | undefined;
  /** Most days in the range, counting both ends. */
  maxDays?: number | undefined;

  /** Writes the length under the calendar while choosing, such as "3 nights". @default false */
  showLength?: boolean | undefined;
  /** Days that mean something, such as holidays, with a dot or a colour in the calendar. */
  marks?: readonly CalendarMark[] | undefined;

  /** Draws something short under the number of a day, such as its price. The day is `YYYY-MM-DD`. */
  renderDay?: ((date: string) => ReactNode) | undefined;
  /** Turns single dates off, given as `YYYY-MM-DD`. A range cannot include one either. */
  shouldDisableDate?: ((date: string) => boolean) | undefined;
  /** Lets a range run over dates that `shouldDisableDate` turns off, as long as its ends do not. @default false */
  allowDisabledInside?: boolean | undefined;
  /** Named ranges beside the calendar, such as "Last 7 days". */
  presets?: readonly DateRangePreset[] | undefined;
  /**
   * The preset to start with, by its `id`, in place of `defaultValue`. Its range is worked out then, so a
   * saved "Last 7 days" is the last 7 days whenever the page is opened.
   */
  defaultPreset?: string | undefined;
  /**
   * Called when a preset is chosen, with its `id`, and with `null` when the dates are changed by hand or
   * cleared. Save it to open the page with the same preset. It comes before `onValueChange`.
   */
  onPresetChange?: ((preset: string | null) => void) | undefined;
  /** Submits the `id` of the chosen preset under this name. */
  presetName?: string | undefined;
  /** Writes the name of the chosen preset in the field, before the dates. @default false */
  showPreset?: boolean | undefined;
  /** Months shown side by side. A narrow screen always shows one. @default 2 */
  months?: 1 | 2 | undefined;

  /** Writes the number of each week before its days. @default false */
  showWeekNumbers?: boolean | undefined;

  /** Content under the calendar, such as the total for the dates that are being chosen. */
  footer?: ReactNode | ((range: DateRange | null) => ReactNode) | undefined;
  /** Holds the choice until an Apply button is pressed, for a page that reloads on every change. @default false */
  requireApply?: boolean | undefined;
  /** Closes the calendar once both dates are chosen. @default true */
  closeOnSelect?: boolean | undefined;
  /** Shows a clear button while there is a range. @default true */
  clearable?: boolean | undefined;
  /** Locale for month and day names. The browser's by default. */
  locale?: string | undefined;
  /** First day of the week, from 0 for Sunday. The locale's by default. */
  weekStartsOn?: number | undefined;
  /** Visible label for the pair. */
  label?: ReactNode | undefined;
  /**
   * Puts the label inside the box, where a placeholder would be, and moves it up onto the edge once there
   * is a value or the field is in use. As `Textbox` does with `variant="outline"`.
   *
   * @default false
   */
  floatingLabel?: boolean | undefined;
  /** Accessible name of the first date. @default "Start date" */
  startLabel?: string | undefined;
  /** Accessible name of the second date. @default "End date" */
  endLabel?: string | undefined;
  /** Placeholder of the first date. The format by default. */
  startPlaceholder?: string | undefined;
  /** Placeholder of the second date. The format by default. */
  endPlaceholder?: string | undefined;
  /** What stands between the dates. A dash by default. */
  separator?: ReactNode | undefined;
  /** Help or error text under the field. */
  helperText?: ReactNode | undefined;
  /** Marks the field as having a problem. @default false */
  invalid?: boolean | undefined;
  /**
   * Something to say about the value that is not an error: `warning`, `success` or `info`. Put the reason in
   * `helperText`. `invalid` goes before it.
   */
  status?: FieldStatus | undefined;
  /** Marks the field as required. @default false */
  required?: boolean | undefined;
  /** Turns the field off. @default false */
  disabled?: boolean | undefined;
  /** Shows the range without letting it change. @default false */
  readOnly?: boolean | undefined;
  /** Id of the form to send the dates with, when the field is not inside it. */
  form?: string | undefined;
  /** Submits the first date under this name, as `YYYY-MM-DD`. */
  startName?: string | undefined;
  /** Submits the second date under this name, as `YYYY-MM-DD`. */
  endName?: string | undefined;
  /** Size of the field. @default "md" */
  size?: Size | undefined;
  /** Fills the width of the container. @default false */
  fullWidth?: boolean | undefined;
  /** Replaces the built-in strings, by key. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<DateRangeFieldPart> | undefined;
  /** Extra props per inner part. */
  slotProps?: PartSlotProps<DateRangeFieldPart> | undefined;
  /** Forwarded to the first `<input>`. */
  ref?: Ref<HTMLInputElement> | undefined;
}

export type DateRangeFieldProps = DateRangeFieldOwnProps &
  Omit<HTMLAttributes<HTMLDivElement>, keyof DateRangeFieldOwnProps | "children">;
