import type { HTMLAttributes, Ref } from "react";
import type { Tone } from "../../foundations";
import type { Messages } from "../../i18n";
import type { PartClassNames } from "../../types";

/** The value of one day. */
export interface CalendarHeatmapDay {
  /** `YYYY-MM-DD`. */
  date: string;
  /** Its value. */
  value: number;
  /** More about it, such as "3 trades". Shown and read out after the value. */
  label?: string | undefined;
}

/** Inner parts of a calendar heatmap, for `classNames`. */
export type CalendarHeatmapPart =
  "root" | "scroller" | "plot" | "month" | "month-total" | "weekday" | "day" | "tooltip" | "legend";

export interface CalendarHeatmapOwnProps {
  /** The days that have a value, in any order. */
  days: readonly CalendarHeatmapDay[];
  /** What the values are: "Profit in 2026". The accessible name. */
  label: string;
  /** The first day, `YYYY-MM-DD`. A year before `to` by default. */
  from?: string | undefined;
  /** The last day, `YYYY-MM-DD`. The last of `days` by default. */
  to?: string | undefined;
  /**
   * `sequential` goes from little to much in one colour. `diverging` has a colour for more than 0 and one
   * for less, as for profit and loss.
   *
   * @default "sequential"
   */
  scale?: "sequential" | "diverging" | undefined;
  /** The value of the strongest colour. The largest one in `days` by default. */
  max?: number | undefined;
  /** How many strengths a colour has. @default 4 */
  levels?: 2 | 3 | 4 | 5 | undefined;
  /** The colour, or that of values over 0 with `diverging`. `"primary"`, or `"success"`, by default. */
  tone?: Tone | undefined;
  /** The colour of values under 0. @default "danger" */
  negativeTone?: Tone | undefined;
  /** First day of the week, 0 for Sunday to 6 for Saturday. From the locale by default. */
  weekStartsOn?: number | undefined;
  /** Writes the months over the weeks. @default true */
  showMonths?: boolean | undefined;
  /** Leaves a gap between months, so that each one stands by itself. @default false */
  splitMonths?: boolean | undefined;
  /** Writes what the values of a month add up to under its name. Turns `splitMonths` on. @default false */
  showMonthTotals?: boolean | undefined;
  /** Writes every other weekday beside the rows. @default true */
  showWeekdays?: boolean | undefined;
  /** Shows what the colours mean under it. @default true */
  showLegend?: boolean | undefined;
  /** Size of the squares. @default "md" */
  size?: "sm" | "md" | "lg" | undefined;
  /** Writes a value: `(value) => "€" + value`. */
  formatValue?: ((value: number) => string) | undefined;
  /** Makes days clickable. Called with the day and its value, or `null` when it has none. */
  onDayClick?: ((date: string, day: CalendarHeatmapDay | null) => void) | undefined;
  /** Locale for dates and numbers. The browser's by default. */
  locale?: string | undefined;
  /** Replaces the built-in strings, for translation. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<CalendarHeatmapPart> | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLDivElement> | undefined;
}

export type CalendarHeatmapProps = CalendarHeatmapOwnProps &
  Omit<HTMLAttributes<HTMLDivElement>, keyof CalendarHeatmapOwnProps | "children">;
