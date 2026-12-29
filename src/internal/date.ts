/**
 * Calendar dates on the platform's own `Date` and `Intl`, with no date library.
 *
 * Every date here is a *calendar day*, not an instant, so they are built at UTC midnight
 * and read with the `getUTC*` methods. That makes them immune to the local time zone and
 * to daylight-saving jumps: adding a day is always exactly one day, and an ISO string
 * round-trips to the same day on every machine.
 */

import { dateTimeFormat } from "./intl";

/** A calendar day at UTC midnight. */
export function makeDate(year: number, month: number, day: number): Date {
  const date = new Date(Date.UTC(2000, 0, 1));
  date.setUTCFullYear(year, month, day);
  return date;
}

/** Today in the user's own time zone, as a calendar day. */
export function today(): Date {
  const now = new Date();
  return makeDate(now.getFullYear(), now.getMonth(), now.getDate());
}

/**
 * Like {@link fromISO}, but a `YYYY-MM` value is read as that month's *last* day, so a
 * month used as an upper bound includes the whole month.
 */
export function fromISOUpper(value: string | null | undefined): Date | null {
  const date = fromISO(value);
  if (date === null || value === null || value === undefined || value.length !== 7) return date;
  return makeDate(date.getUTCFullYear(), date.getUTCMonth() + 1, 0);
}

const ISO_DAY = /^(\d{4})-(\d{2})-(\d{2})$/;
const ISO_MONTH = /^(\d{4})-(\d{2})$/;

/**
 * `YYYY-MM-DD` (or `YYYY-MM`, read as the 1st) to a calendar day. Anything else, and
 * impossible days like `2026-02-30`, give `null`.
 */
export function fromISO(value: string | null | undefined): Date | null {
  if (value === null || value === undefined || value === "") return null;
  const day = ISO_DAY.exec(value);
  const month = day === null ? ISO_MONTH.exec(value) : null;
  const match = day ?? month;
  if (match === null) return null;
  const y = Number(match[1]);
  const m = Number(match[2]) - 1;
  const d = day === null ? 1 : Number(match[3]);
  const date = makeDate(y, m, d);
  return date.getUTCFullYear() === y && date.getUTCMonth() === m && date.getUTCDate() === d
    ? date
    : null;
}

function pad(value: number, width = 2): string {
  return String(value).padStart(width, "0");
}

/** A calendar day to `YYYY-MM-DD`. */
export function toISO(date: Date): string {
  return `${pad(date.getUTCFullYear(), 4)}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

/** A calendar day to `YYYY-MM`. */
export function toISOMonth(date: Date): string {
  return `${pad(date.getUTCFullYear(), 4)}-${pad(date.getUTCMonth() + 1)}`;
}

export function addDays(date: Date, days: number): Date {
  return makeDate(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + days);
}

/** Adds months, clamping the day so 31 January + 1 month is 28 or 29 February. */
export function addMonths(date: Date, months: number): Date {
  const target = makeDate(date.getUTCFullYear(), date.getUTCMonth() + months, 1);
  const last = daysInMonth(target.getUTCFullYear(), target.getUTCMonth());
  return makeDate(target.getUTCFullYear(), target.getUTCMonth(), Math.min(date.getUTCDate(), last));
}

export function daysInMonth(year: number, month: number): number {
  return makeDate(year, month + 1, 0).getUTCDate();
}

export function sameDay(a: Date | null, b: Date | null): boolean {
  return a !== null && b !== null && a.getTime() === b.getTime();
}

export function sameMonth(a: Date | null, b: Date | null): boolean {
  return (
    a !== null &&
    b !== null &&
    a.getUTCFullYear() === b.getUTCFullYear() &&
    a.getUTCMonth() === b.getUTCMonth()
  );
}

/** Clamps a day into `[min, max]`; either bound may be `null`. */
export function clampDate(date: Date, min: Date | null, max: Date | null): Date {
  if (min !== null && date.getTime() < min.getTime()) return min;
  if (max !== null && date.getTime() > max.getTime()) return max;
  return date;
}

export function outOfRange(date: Date, min: Date | null, max: Date | null): boolean {
  return (
    (min !== null && date.getTime() < min.getTime()) ||
    (max !== null && date.getTime() > max.getTime())
  );
}

const TOKENS = /YYYY|YY|MMMM|MMM|MM|M|DD|D/g;

/** Which parts of a day are written, and how. */
export type DateWords = Omit<Intl.DateTimeFormatOptions, "calendar" | "timeZone">;

/** Writes days of this module: in the calendar they are counted in, and in the time zone they are kept in. */
export function dateFormat(locale: string | undefined, words: DateWords): Intl.DateTimeFormat {
  return dateTimeFormat(locale, { ...words, calendar: "gregory", timeZone: "UTC" });
}

/**
 * Month names in a locale, January first.
 *
 * Always the Gregorian calendar, which is what every date here is counted in. Persian and Saudi Arabic
 * name another calendar's months by default, and Thai counts years from another start.
 */
export function monthNames(locale: string | undefined, width: "long" | "short"): string[] {
  const format = dateFormat(locale, {
    month: width,
  });
  return Array.from({ length: 12 }, (_, month) => format.format(makeDate(2021, month, 1)));
}

/** Writes whole days in words: "Saturday, 14 March 2026". */
export function longDate(locale: string | undefined): Intl.DateTimeFormat {
  return dateFormat(locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/** Weekday names in a locale, starting from `weekStartsOn` (0 is Sunday). */
export function weekdayNames(
  locale: string | undefined,
  width: "long" | "short" | "narrow",
  weekStartsOn: number
): string[] {
  const format = dateFormat(locale, {
    weekday: width,
  });
  // 3 January 2021 was a Sunday.
  return Array.from({ length: 7 }, (_, index) =>
    format.format(makeDate(2021, 0, 3 + ((index + weekStartsOn) % 7)))
  );
}

/**
 * Format a day with a pattern: `YYYY`, `YY`, `MMMM` (localised name), `MMM`, `MM`, `M`,
 * `DD`, `D`. Everything else is copied.
 */
export function formatDate(date: Date, pattern: string, locale?: string): string {
  return pattern.replace(TOKENS, (token) => {
    switch (token) {
      case "YYYY":
        return pad(date.getUTCFullYear(), 4);
      case "YY":
        return pad(date.getUTCFullYear() % 100);
      case "MMMM":
        return monthNames(locale, "long")[date.getUTCMonth()] ?? "";
      case "MMM":
        return monthNames(locale, "short")[date.getUTCMonth()] ?? "";
      case "MM":
        return pad(date.getUTCMonth() + 1);
      case "M":
        return String(date.getUTCMonth() + 1);
      case "DD":
        return pad(date.getUTCDate());
      default:
        return String(date.getUTCDate());
    }
  });
}

function foldText(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/\.$/, "");
}

/** A month name (long or short, any case, accents ignored, prefix of 3+ letters) to 0-11. */
function monthFromName(word: string, locale: string | undefined): number {
  const needle = foldText(word);
  const long = monthNames(locale, "long").map(foldText);
  const short = monthNames(locale, "short").map(foldText);
  // A whole name counts at any length: "3\u6708" is two characters. Only a shortened one needs three.
  const whole = [long.indexOf(needle), short.indexOf(needle)].find((month) => month !== -1);
  if (whole !== undefined) return whole;
  if (needle.length < 3) return -1;
  for (let month = 0; month < 12; month += 1) {
    if ((long[month] ?? "").startsWith(needle) || needle.startsWith(short[month] ?? "\u0000")) {
      return month;
    }
  }
  return -1;
}

/**
 * Parse typed text against a pattern such as `DD/MM/YYYY` or `MMMM YYYY`.
 *
 * Lenient about separators (any run of non-digits separates numeric fields, so `3-7-2026`
 * and `03.07.2026` both read for `DD/MM/YYYY`) and about padding, and also takes the digits
 * run together (`03072026`). A month-name field takes a full or abbreviated name in the
 * locale, or a number. Strict about the result: an impossible day is `null`. A two-digit
 * year is read as 20YY; pass `fullYear` to insist on four digits, as live typing does.
 */
export function parseDate(
  text: string,
  pattern: string,
  locale?: string,
  options: { fullYear?: boolean } = {}
): Date | null {
  const order = pattern.match(TOKENS) ?? [];
  const trimmed = text.trim();
  if (trimmed === "" || order.length === 0) return null;
  const named = order.some((token) => token.startsWith("MMM"));

  let parts = (named ? trimmed.split(/[\s,./-]+/) : trimmed.split(/\D+/)).filter(
    (part) => part !== ""
  );
  if (!named && parts.length === 1 && parts[0] !== undefined) {
    // Digits run together: split by the pattern's own widths.
    const digits = parts[0];
    const widths = order.map((token) => (token === "YYYY" ? 4 : 2));
    if (digits.length !== widths.reduce((sum, width) => sum + width, 0)) return null;
    parts = [];
    let at = 0;
    for (const width of widths) {
      parts.push(digits.slice(at, at + width));
      at += width;
    }
  }
  if (parts.length !== order.length) return null;

  let year = Number.NaN;
  let month = Number.NaN;
  let day = 1;
  for (const [index, token] of order.entries()) {
    const raw = parts[index] ?? "";
    if (token.startsWith("MMM") && !/^\d+$/.test(raw)) {
      month = monthFromName(raw, locale);
      continue;
    }
    if (!/^\d+$/.test(raw)) return null;
    const value = Number(raw);
    if (token.startsWith("Y")) {
      // While typing, `fullYear` holds back "7/3/2" and "7/3/202" until the year is whole.
      if (token === "YYYY" && options.fullYear === true && raw.length !== 4) return null;
      if (raw.length !== 2 && raw.length !== 4) return null;
      year = raw.length === 2 ? 2000 + value : value;
    } else if (token.startsWith("M")) month = value - 1;
    else day = value;
  }
  if (!Number.isFinite(year) || !Number.isFinite(month)) return null;
  if (month < 0 || month > 11 || day < 1 || day > daysInMonth(year, month)) return null;
  return makeDate(year, month, day);
}

/** The first day of the week for a locale (0 is Sunday), from `Intl.Locale` week info. */
export function weekStartFor(locale: string | undefined): number {
  try {
    const resolved = new Intl.Locale(locale ?? new Intl.DateTimeFormat().resolvedOptions().locale);
    const info =
      (resolved as unknown as { getWeekInfo?: () => { firstDay: number } }).getWeekInfo?.() ??
      (resolved as unknown as { weekInfo?: { firstDay: number } }).weekInfo;
    if (info !== undefined) return info.firstDay % 7;
  } catch {
    // An unknown locale falls through to the default.
  }
  return 1;
}
