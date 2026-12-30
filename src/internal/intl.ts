/**
 * The formatters of `Intl`, kept once they are made.
 *
 * Making one takes many times longer than using it, and a table or a chart writes hundreds of numbers each
 * time it is drawn. There are only as many as there are pairs of a language and a format on the page.
 */

const numbers = new Map<string, Intl.NumberFormat>();
const dates = new Map<string, Intl.DateTimeFormat>();
const collators = new Map<string, Intl.Collator>();
const plurals = new Map<string, Intl.PluralRules>();

function kept<T>(made: Map<string, T>, key: string, make: () => T): T {
  let found = made.get(key);
  if (found === undefined) {
    found = make();
    made.set(key, found);
  }
  return found;
}

const keyOf = (locale: string | undefined, options: object | undefined): string =>
  options === undefined ? (locale ?? "") : `${locale ?? ""}|${JSON.stringify(options)}`;

export const numberFormat = (
  locale: string | undefined,
  options?: Intl.NumberFormatOptions
): Intl.NumberFormat =>
  kept(numbers, keyOf(locale, options), () => new Intl.NumberFormat(locale, options));

/** Without a time zone it is made anew: it would hold on to the zone the computer had at first. */
export const dateTimeFormat = (
  locale: string | undefined,
  options: Intl.DateTimeFormatOptions
): Intl.DateTimeFormat =>
  options.timeZone === undefined
    ? new Intl.DateTimeFormat(locale, options)
    : kept(dates, keyOf(locale, options), () => new Intl.DateTimeFormat(locale, options));

/** For sorting text. `numeric` puts "Item 9" before "Item 10". */
export const collatorFor = (locale: string | undefined): Intl.Collator =>
  kept(
    collators,
    locale ?? "",
    () => new Intl.Collator(locale, { numeric: true, sensitivity: "base" })
  );

export const pluralRules = (locale: string): Intl.PluralRules =>
  kept(plurals, locale, () => new Intl.PluralRules(locale));

/** A number as a language writes it, with at most two decimals, or as `options` say. */
export const formatNumber = (
  value: number,
  locale: string | undefined,
  options: Intl.NumberFormatOptions = TWO_DECIMALS
): string => numberFormat(locale, options).format(value);

/**
 * A whole percentage: "45%", or "45 %" in German. An app that names no locale gets the English form, so that
 * the server and the browser write the same.
 */
export const formatPercent = (percent: number, locale: string | undefined): string =>
  numberFormat(locale ?? "en-US", PERCENT).format(Math.round(percent) / 100);

const PERCENT: Intl.NumberFormatOptions = { style: "percent" };
const TWO_DECIMALS: Intl.NumberFormatOptions = { maximumFractionDigits: 2 };
