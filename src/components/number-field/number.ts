/** Reading, writing and stepping numbers. No React here. */

import { decimalsOf, numberFormat } from "../../internal";

/** Rounds to a number of decimal places, without the binary error of multiplying. */
export function roundTo(value: number, places: number): number {
  return Number(value.toFixed(Math.min(Math.max(places, 0), 20)));
}

/** Keeps a number within its limits. */
export function clampNumber(value: number, min?: number, max?: number): number {
  let next = value;
  if (max !== undefined && next > max) next = max;
  if (min !== undefined && next < min) next = min;
  return next;
}

/** The nearest number that is a whole count of steps away from `base`. */
export function snap(value: number, step: number, base: number): number {
  const places = Math.max(decimalsOf(step), decimalsOf(base));
  return roundTo(base + Math.round((value - base) / step) * step, places);
}

/**
 * Reads typed text as a number in a locale: its own digits, group and decimal marks, and any
 * currency or unit around them. `null` when it is not a number.
 */
export function parseNumber(
  text: string,
  locale: string | undefined,
  format: Intl.NumberFormatOptions | undefined
): number | null {
  const parts = numberFormat(locale).formatToParts(-1234567.8);
  const decimal = parts.find((part) => part.type === "decimal")?.value ?? ".";
  const group = parts.find((part) => part.type === "group")?.value ?? ",";
  const digits = numberFormat(locale, { useGrouping: false }).format(9876543210);
  const zeroToNine = [...digits].reverse();

  let plain = "";
  for (const char of text) {
    const digit = zeroToNine.indexOf(char);
    plain += digit === -1 ? char : String(digit);
  }
  plain = plain
    .replace(/[\u2212\u2012\u2013\uFE63\uFF0D]/g, "-")
    .replace(/[\u200E\u200F\u061C\s\u00A0\u202F]/g, "");
  if (!/\s/.test(group)) plain = plain.split(group).join("");
  if (decimal !== ".") plain = plain.split(decimal).join(".");

  /* The first run that looks like a number; a currency such as "kr." may hold a dot of its own. */
  const match = /-?(?:\d+\.?\d*|\.\d+)/.exec(plain);
  if (match === null) return null;
  const magnitude = Number(match[0]);
  if (!Number.isFinite(magnitude)) return null;
  /* A minus can come before the currency: "-₹5". Accounting style uses brackets. */
  const negative =
    match[0].startsWith("-") ||
    plain.slice(0, match.index).includes("-") ||
    (format?.currencySign === "accounting" && plain.includes("("));
  const signed = negative ? -Math.abs(magnitude) : magnitude;
  return format?.style === "percent" ? roundTo(signed / 100, decimalsOf(signed) + 2) : signed;
}
