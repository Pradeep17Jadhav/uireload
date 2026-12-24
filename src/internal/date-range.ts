/** The rules of a period between two days, for every component that picks one. */

import { addDays, outOfRange } from "./date";

const DAY = 86_400_000;

/** `nights` leaves the last day out, because a guest who leaves that morning does not sleep there. */
export type RangeUnit = "days" | "nights";

export interface RangeRules {
  min: Date | null;
  max: Date | null;
  minLength: number | undefined;
  maxLength: number | undefined;
  unit: RangeUnit;
  /** Days that are taken or closed. */
  isOff: ((date: Date) => boolean) | undefined;
  /** Whether such a day may lie between the two ends. */
  allowOffInside: boolean;
}

export type RangeProblem = "order" | "outOfRange" | "tooShort" | "tooLong" | "unavailable";

/** Days, both ends included, or the nights between them. */
export function rangeLength(start: Date, end: Date, unit: RangeUnit): number {
  return Math.round((end.getTime() - start.getTime()) / DAY) + (unit === "days" ? 1 : 0);
}

/** Why two days are no valid period, or `null`. */
export function rangeProblem(start: Date, end: Date, rules: RangeRules): RangeProblem | null {
  const { min, max, unit, isOff } = rules;
  if (end.getTime() < start.getTime()) return "order";
  if (outOfRange(start, min, max) || outOfRange(end, min, max)) return "outOfRange";
  const length = rangeLength(start, end, unit);
  const shortest = unit === "nights" ? Math.max(1, rules.minLength ?? 1) : (rules.minLength ?? 1);
  if (length < shortest) return "tooShort";
  if (rules.maxLength !== undefined && length > rules.maxLength) return "tooLong";
  if (isOff !== undefined) {
    /* With nights the last day is not used, so it may be the first day of somebody else. */
    const every = rules.allowOffInside ? Math.max(1, length - 1) : 1;
    for (let day = 0; day < length; day += every) {
      if (isOff(addDays(start, day))) return "unavailable";
    }
  }
  return null;
}

/** Whether a day can be the other end of a period that starts, or ends, at `from`. */
export function canEndAt(from: Date, date: Date, rules: RangeRules): boolean {
  const [start, end] = date.getTime() < from.getTime() ? [date, from] : [from, date];
  return rangeProblem(start, end, rules) === null;
}
