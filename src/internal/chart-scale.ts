/** The numbers behind the charts. No React here. */

import { dateTimeFormat } from "./intl";
import type { Place } from "./line-path";

/** Without the noise of floating point: 0.30000000000000004 becomes 0.3. */
const clean = (value: number): number => Number(value.toPrecision(12));

export interface Scale {
  min: number;
  max: number;
  /** Round numbers from `min` to `max`. */
  ticks: number[];
  /** Where a value is, from 0 to 100. Outside the scale it is held at the end. */
  at: (value: number) => number;
}

/** The round step (1, 2, 2.5 or 5 times a power of ten) that divides a length into about `count` parts. */
function roundStep(length: number, count: number): number {
  const rough = length / Math.max(count, 1);
  const power = 10 ** Math.floor(Math.log10(rough));
  const share = rough / power;
  return power * (share <= 1 ? 1 : share <= 2 ? 2 : share <= 2.5 ? 2.5 : share <= 5 ? 5 : 10);
}

/**
 * A scale that fits the values. An end that the caller did not set moves out to a round number.
 */
export function fitScale(
  values: Iterable<number>,
  {
    min,
    max,
    count = 5,
    zero = false,
  }: {
    min?: number | undefined;
    max?: number | undefined;
    /** About how many parts to divide it into. */
    count?: number;
    /** Whether 0 has to be on it, as for bars. */
    zero?: boolean;
  } = {}
): Scale {
  let low = Number.POSITIVE_INFINITY;
  let high = Number.NEGATIVE_INFINITY;
  for (const value of values) {
    if (!Number.isFinite(value)) continue;
    if (value < low) low = value;
    if (value > high) high = value;
  }
  if (low > high) [low, high] = [0, 1];
  if (zero) {
    low = Math.min(low, 0);
    high = Math.max(high, 0);
  }
  low = min ?? low;
  high = max ?? high;
  if (low >= high) {
    /* All the same: the value in the middle, or 0 at one end of it. */
    const room = Math.abs(low) / 2 || 1;
    if (max === undefined && !(zero && low < 0)) high = low + room;
    else if (min === undefined) low = high - room;
    else high = low + room;
    if (min === undefined && max === undefined && !zero) low -= room;
  }

  /* Two ends that were both given can be the same number, and a scale needs a length. */
  if (low >= high) high = low + (Math.abs(low) / 2 || 1);

  const step = roundStep(high - low, count);
  const start = min ?? clean(Math.floor(clean(low / step)) * step);
  const end = max === undefined ? clean(Math.ceil(clean(high / step)) * step) : high;
  const ticks: number[] = [];
  for (let index = Math.ceil(clean(start / step)); ; index += 1) {
    const tick = clean(index * step);
    if (tick > end) break;
    ticks.push(tick === 0 ? 0 : tick);
  }
  return {
    min: start,
    max: end,
    ticks,
    at: (value) => ((Math.min(Math.max(value, start), end) - start) / (end - start)) * 100,
  };
}

/**
 * Fewer points for a line that has more than can be seen: the first, lowest, highest and last one in each of
 * `columns` upright strips. No peak is lost, and the browser draws a path of a fixed length.
 */
export function thinRun(run: readonly Place[], columns = 1000): readonly Place[] {
  if (run.length <= columns * 4) return run;
  const first = run[0]?.x ?? 0;
  const width = ((run.at(-1)?.x ?? 0) - first) / columns || 1;
  const kept: Place[] = [];
  let start = 0;
  while (start < run.length) {
    const from = run[start] as Place;
    const strip = Math.floor((from.x - first) / width);
    let low = start;
    let high = start;
    let end = start;
    for (let index = start + 1; index < run.length; index += 1) {
      const place = run[index] as Place;
      if (Math.floor((place.x - first) / width) !== strip) break;
      if (place.y < (run[low] as Place).y) low = index;
      if (place.y > (run[high] as Place).y) high = index;
      end = index;
    }
    for (const index of [...new Set([start, low, high, end])].sort((a, b) => a - b)) {
      kept.push(run[index] as Place);
    }
    start = end + 1;
  }
  return kept;
}

/** The index of the number nearest to `target`, in a list that goes up. */
export function nearestIndex(sorted: readonly number[], target: number): number {
  let low = 0;
  let high = sorted.length - 1;
  while (high - low > 1) {
    const middle = (low + high) >> 1;
    if ((sorted[middle] ?? 0) <= target) low = middle;
    else high = middle;
  }
  return Math.abs((sorted[high] ?? 0) - target) < Math.abs((sorted[low] ?? 0) - target)
    ? high
    : low;
}

/**
 * Which labels to write so that none runs into the next. `at` is where each one is, from 0 to 100, going up,
 * and `room` the share of the width that one needs.
 */
export function labelsThatFit(at: readonly number[], room: number): number[] {
  const last = at.length - 1;
  if (last < 1) return last < 0 ? [] : [0];
  const span = (at[last] ?? 0) - (at[0] ?? 0);
  const most = Math.max(1, Math.floor(span / Math.max(room, 0.1)));
  if (last <= most) {
    /* They would all fit if they were spread evenly. Leave out those that are too near. */
    const kept: number[] = [];
    let before = Number.NEGATIVE_INFINITY;
    at.forEach((place, index) => {
      if (place - before < room * 0.98) return;
      kept.push(index);
      before = place;
    });
    return kept;
  }
  const every = Math.ceil(last / most);
  /* Evenly placed labels keep an even rhythm, as in "every third". */
  const isEven = at.every(
    (place, index) => Math.abs(place - ((at[0] ?? 0) + (span * index) / last)) < 0.5
  );
  if (isEven) return at.flatMap((_, index) => (index % every === 0 ? [index] : []));
  const found = new Set<number>();
  for (let part = 0; part <= most; part += 1) {
    found.add(nearestIndex(at, (at[0] ?? 0) + (span * part) / most));
  }
  let before = Number.NEGATIVE_INFINITY;
  return [...found].filter((index) => {
    const place = at[index] ?? 0;
    if (place - before < room * 0.98) return false;
    before = place;
    return true;
  });
}

const HOUR = 3_600_000;

/**
 * Writes a date as shortly as the length of the whole axis (`span`) allows, or in full. Dates that are most of
 * a day apart (`gap`) are days, and get no time.
 */
export function dateWriter(
  locale: string | undefined,
  timeZone: string | undefined,
  span: number,
  gap: number
): { axis: (date: Date) => string; value: (date: Date) => string } {
  const days = span / (24 * HOUR);
  const isDaily = gap >= 20 * HOUR;
  const format = (options: Intl.DateTimeFormatOptions): ((date: Date) => string) => {
    /* Without a calendar of its own, some locales count other months and years. */
    const formatter = dateTimeFormat(locale, {
      calendar: "gregory",
      ...(timeZone === undefined ? undefined : { timeZone }),
      ...options,
    });
    return (date) => (Number.isNaN(date.getTime()) ? "" : formatter.format(date));
  };
  const time = { hour: "2-digit", minute: "2-digit" } as const;
  const day = { day: "numeric", month: "short" } as const;
  return {
    axis: format(
      isDaily || days > 2 ? (days <= 300 ? day : { month: "short", year: "numeric" }) : time
    ),
    value: format({ ...day, year: "numeric", ...(isDaily ? undefined : time) }),
  };
}

/** Whether a value can be drawn. */
export const isKnown = (value: number | null | undefined): value is number =>
  value !== null && value !== undefined && Number.isFinite(value);
