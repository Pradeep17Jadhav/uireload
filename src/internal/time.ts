/**
 * Times of day.
 *
 * A time is a number of seconds since midnight inside the library, and `HH:mm` or `HH:mm:ss` outside it.
 * Neither has a date or a time zone, so a time never moves when the clocks change.
 */
import { dateTimeFormat } from "./intl";

export interface TimeFormat {
  /** 12-hour clock, with a day period. */
  hour12: boolean;
  /** Whether seconds are part of the value. */
  seconds: boolean;
  locale?: string | undefined;
}

const DAY = 24 * 3600;

const pad = (value: number): string => String(value).padStart(2, "0");

/** `HH:mm` or `HH:mm:ss` to seconds since midnight. Anything else gives `null`. */
export function fromISOTime(value: string | null | undefined): number | null {
  const match = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(value ?? "");
  if (match === null) return null;
  const [hours, minutes, seconds] = [Number(match[1]), Number(match[2]), Number(match[3] ?? 0)];
  if (hours > 23 || minutes > 59 || seconds > 59) return null;
  return hours * 3600 + minutes * 60 + seconds;
}

/** Seconds since midnight to `HH:mm`, or `HH:mm:ss`. */
export function toISOTime(time: number, seconds = false): string {
  const at = ((Math.trunc(time) % DAY) + DAY) % DAY;
  const text = `${pad(Math.floor(at / 3600))}:${pad(Math.floor(at / 60) % 60)}`;
  return seconds ? `${text}:${pad(at % 60)}` : text;
}

/** Whether a locale writes times on a 12-hour clock. */
export function usesHour12(locale: string): boolean {
  try {
    return (
      dateTimeFormat(locale, { hour: "numeric", timeZone: "UTC" }).resolvedOptions().hour12 === true
    );
  } catch {
    return false;
  }
}

/** The words for before and after noon in a locale, and whether they come before the hour. */
export function dayPeriods(locale: string | undefined): {
  names: readonly [string, string];
  first: boolean;
} {
  const format = dateTimeFormat(locale, {
    hour: "numeric",
    hour12: true,
    timeZone: "UTC",
  });
  const partsAt = (hour: number) => format.formatToParts(new Date(Date.UTC(2021, 0, 1, hour)));
  const nameAt = (hour: number, fallback: string): string =>
    partsAt(hour).find((part) => part.type === "dayPeriod")?.value ?? fallback;
  const order = partsAt(9).map((part) => part.type);
  const period = order.indexOf("dayPeriod");
  return {
    names: [nameAt(9, "AM"), nameAt(15, "PM")],
    first: period !== -1 && period < order.indexOf("hour"),
  };
}

/** Seconds since midnight as people write it: `14:05`, or `2:05 PM`. */
export function formatTime(time: number, { hour12, seconds, locale }: TimeFormat): string {
  const text = toISOTime(time, seconds);
  if (!hour12) return text;
  const hour = Math.floor(time / 3600);
  const clock = `${hour % 12 === 0 ? 12 : hour % 12}${text.slice(2)}`;
  const { names, first } = dayPeriods(locale);
  const period = names[hour < 12 ? 0 : 1];
  return first ? `${period} ${clock}` : `${clock} ${period}`;
}

const fold = (text: string): string => text.toLowerCase().replace(/[.\s\u00a0\u202f]/g, "");

/**
 * Reads a typed time: `14:05`, `14.05`, `1405`, `2:05 pm`, `2p`. An impossible time gives `null`.
 *
 * A 24-hour time is read in a 12-hour field too. `whole` insists on every part, which holds back `1:3` on
 * the way to `1:30` while someone is typing.
 */
export function parseTime(
  text: string,
  { hour12, seconds: withSeconds, locale }: TimeFormat,
  options: { whole?: boolean } = {}
): number | null {
  const trimmed = text.trim();
  const words = fold(trimmed.replace(/[\d:]/g, ""));
  const digits = trimmed.split(/\D+/).filter((part) => part !== "");
  if (digits.length === 0) return null;

  let period: 0 | 1 | null = null;
  if (words !== "") {
    const { names } = dayPeriods(locale);
    if (words === fold(names[0]) || words === "am" || words === "a") period = 0;
    else if (words === fold(names[1]) || words === "pm" || words === "p") period = 1;
    // Letters between the parts, as in "14h30", are fine. Any other word is not a time.
    else if (!/^[-,h]+$/.test(words)) return null;
  }

  let parts = digits;
  if (digits.length === 1 && digits[0] !== undefined && digits[0].length > 2) {
    const run = digits[0].length % 2 === 1 ? `0${digits[0]}` : digits[0];
    if (run.length > 6) return null;
    parts = run.match(/\d\d/g) ?? [];
  }
  if (parts.length > (withSeconds ? 3 : 2) || parts.some((part) => part.length > 2)) return null;

  let hours = Number(parts[0]);
  const minutes = Number(parts[1] ?? 0);
  const seconds = Number(parts[2] ?? 0);

  if (options.whole === true) {
    if (parts.length !== (withSeconds ? 3 : 2)) return null;
    if (parts.slice(1).some((part) => part.length !== 2)) return null;
    // "2:05" may still become "2:05 PM".
    if (hour12 && period === null && hours > 0 && hours < 13) return null;
  }

  if (period !== null && hours <= 12) {
    if (hours === 0) return null;
    hours = (hours % 12) + period * 12;
  }
  if (hours > 23 || minutes > 59 || seconds > 59) return null;
  return hours * 3600 + minutes * 60 + seconds;
}
