import type { HTMLAttributes, ReactNode, Ref } from "react";
import type { CalendarMark } from "../../internal/calendar-panel";
import type { Messages } from "../../i18n";
import type { Size } from "../../types";

export type { CalendarMark, CalendarMarkDate } from "../../internal/calendar-panel";

export type CalendarView = "day" | "month" | "year";

/** The first and last day of a period, `YYYY-MM-DD`, both included. */
export interface CalendarRange {
  /** First day, as an ISO date. */
  start: string;
  /** Last day, as an ISO date. It is part of the period. */
  end: string;
}

export interface CalendarOwnProps {
  /**
   * How much can be chosen. `single` uses `value`, `multiple` uses `dates`, and `range` uses `range`.
   *
   * @default "single"
   */
  selectionMode?: "single" | "multiple" | "range" | undefined;
  /** The days chosen with `multiple`, when controlled, each `YYYY-MM-DD`. */
  dates?: readonly string[] | undefined;
  /** The days chosen at first with `multiple`, when they are not controlled. */
  defaultDates?: readonly string[] | undefined;
  /** Called with all days chosen with `multiple`, earliest first. */
  onDatesChange?: ((dates: string[]) => void) | undefined;
  /** Most days with `multiple`. The others cannot be chosen once there are as many. */
  maxDates?: number | undefined;
  /** The period chosen with `range`, when controlled. */
  range?: CalendarRange | null | undefined;
  /** The period chosen at first with `range`, when it is not controlled. */
  defaultRange?: CalendarRange | null | undefined;
  /** Called with a period once both of its ends are chosen. */
  onRangeChange?: ((range: CalendarRange) => void) | undefined;

  /** What the length of a `range` counts. With `nights` the last day is not used, so it may be a day that `shouldDisableDate` turns off, as at a hotel. @default "days" */
  rangeUnit?: "days" | "nights" | undefined;

  /** Shortest `range`, in days or, with `rangeUnit`, in nights. */
  minDays?: number | undefined;

  /** Longest `range`, in days or, with `rangeUnit`, in nights. */
  maxDays?: number | undefined;

  /** Lets a `range` go over days that `shouldDisableDate` turns off. @default true */
  allowDisabledInside?: boolean | undefined;
  /** Days that mean something, such as holidays, with a dot or a colour. */
  marks?: readonly CalendarMark[] | undefined;
  /** Writes what the marks mean under the days. @default true */
  showLegend?: boolean | undefined;
  /**
   * `board` fills the width there is, with a tall box for each day, for what `renderDay` puts in them.
   *
   * @default "compact"
   */
  layout?: "compact" | "board" | undefined;

  /** Size of the days with `compact`. @default "md" */
  size?: Size | undefined;
  /** Draws something under the number of a day, such as its total. The day is `YYYY-MM-DD`. */
  renderDay?: ((date: string) => ReactNode) | undefined;
  /** Adds a column after the days for something about each week, such as its total. */
  renderWeek?: ((week: CalendarRange) => ReactNode) | undefined;
  /** The heading of that column. @default "Week" */
  weekLabel?: string | undefined;

  /** Writes the number of each week before its days. @default false */
  showWeekNumbers?: boolean | undefined;

  /** Adds a button that goes back to the month of today. @default false */
  showToday?: boolean | undefined;
  /** Called when another month comes into view, with its first day. */
  onMonthChange?: ((month: string) => void) | undefined;
  /** Months side by side. @default 1 */
  months?: number | undefined;
  /** Controlled value: `YYYY-MM-DD`, or `YYYY-MM` when `granularity` is `month`. */
  value?: string | null | undefined;
  /** Uncontrolled initial value, in the same form. @default null */
  defaultValue?: string | null | undefined;
  /** Called with the picked value, in the same form. */
  onValueChange?: ((value: string) => void) | undefined;
  /** The old name of `onValueChange`, which still works. @deprecated Use `onValueChange`. */
  onChange?: ((value: string) => void) | undefined;
  /** Pick a day (`day`) or stop at the month grid (`month`). @default "day" */
  granularity?: "day" | "month" | undefined;
  /** Earliest pickable day, `YYYY-MM-DD` (or `YYYY-MM`). */
  min?: string | undefined;
  /** Latest pickable day, `YYYY-MM-DD` (or `YYYY-MM`). */
  max?: string | undefined;
  /** Disable individual days, given as `YYYY-MM-DD`. */
  shouldDisableDate?: ((date: string) => boolean) | undefined;
  /** BCP 47 locale for names. Defaults to the browser's. */
  locale?: string | undefined;
  /** Replaces the built-in strings, for translation. `UIReloadConfigProvider` sets them for the whole app. */
  messages?: Messages | undefined;
  /** 0 is Sunday. Defaults to the locale's own week start. */
  weekStartsOn?: number | undefined;
  /** The view to open on. */
  openTo?: CalendarView | undefined;
  /** Fill the first and last weeks with the neighbouring months' days. @default true */
  showOutsideDays?: boolean | undefined;
  /** Focus the current day on mount. @default false */
  autoFocus?: boolean | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLDivElement> | undefined;
}

export type CalendarProps = CalendarOwnProps &
  Omit<HTMLAttributes<HTMLDivElement>, keyof CalendarOwnProps | "onSelect">;
