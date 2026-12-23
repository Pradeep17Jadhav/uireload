import type { HTMLAttributes, Ref } from "react";
import type { Messages } from "../../i18n";

export type CalendarView = "day" | "month" | "year";

export interface CalendarOwnProps {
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
