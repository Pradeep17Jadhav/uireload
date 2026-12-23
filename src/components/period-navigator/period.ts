/** Periods of the calendar. No React here. */

import {
  addDays,
  addMonths,
  dateFormat,
  makeDate,
  toISO,
  type DateWords,
} from "../../internal/date";
import type { Period, PeriodUnit } from "./period-navigator.types";

const MONTHS: Readonly<Partial<Record<PeriodUnit, number>>> = { month: 1, quarter: 3, year: 12 };

/** The period that a day is in. */
export function periodOf(day: Date, unit: PeriodUnit, weekStartsOn: number): Period {
  if (unit === "day") return { unit, from: toISO(day), to: toISO(day) };
  if (unit === "week") {
    const from = addDays(day, -((day.getUTCDay() - weekStartsOn + 7) % 7));
    return { unit, from: toISO(from), to: toISO(addDays(from, 6)) };
  }
  const months = MONTHS[unit] ?? 1;
  const from = makeDate(day.getUTCFullYear(), Math.floor(day.getUTCMonth() / months) * months, 1);
  return { unit, from: toISO(from), to: toISO(addDays(addMonths(from, months), -1)) };
}

const FORMATS: Readonly<Record<PeriodUnit, DateWords>> = {
  day: { weekday: "short", day: "numeric", month: "short", year: "numeric" },
  week: { day: "numeric", month: "short", year: "numeric" },
  month: { month: "long", year: "numeric" },
  quarter: { month: "short", year: "numeric" },
  year: { year: "numeric" },
};

/** The period in words, each language in its own way: "March 2026", "2 – 8 Mar 2026". */
export function periodWords(
  from: Date,
  to: Date,
  unit: PeriodUnit,
  locale: string | undefined
): string {
  const format = dateFormat(locale, FORMATS[unit]);
  if (unit !== "week" && unit !== "quarter") return format.format(from);
  /* Newer than the ES version the types are for. */
  const { formatRange } = format as { formatRange?: (from: Date, to: Date) => string };
  return formatRange?.call(format, from, to) ?? `${format.format(from)} – ${format.format(to)}`;
}
