/** The arithmetic of a splitter, in percent of its length. */

export interface PanelLimits {
  min: number;
  max: number;
  collapsible: boolean;
}

const clamp = (value: number, low: number, high: number): number =>
  Math.min(high, Math.max(low, value));

/** Sizes that add up to 100. Panels without one share what is left. */
export function initialSizes(sizes: readonly (number | undefined)[]): number[] {
  const given = sizes.reduce<number>((sum, size) => sum + (size ?? 0), 0);
  const open = sizes.filter((size) => size === undefined).length;
  const share = open === 0 ? 0 : Math.max(0, 100 - given) / open;
  const all = sizes.map((size) => size ?? share);
  const total = all.reduce((sum, size) => sum + size, 0);
  return total <= 0 ? all.map(() => 100 / all.length) : all.map((size) => (size / total) * 100);
}

/** The smallest and largest size the panel before a handle can have, given what the one after it allows. */
export function reach(
  sizes: readonly number[],
  limits: readonly PanelLimits[],
  index: number
): { low: number; high: number } {
  const [before, after] = [limits[index], limits[index + 1]];
  const total = (sizes[index] ?? 0) + (sizes[index + 1] ?? 0);
  if (before === undefined || after === undefined) return { low: 0, high: total };
  const low = Math.max(before.min, total - after.max);
  const high = Math.min(before.max, total - after.min);
  /* The two panels cannot both have what they ask for, so nothing moves. */
  return low > high ? { low: sizes[index] ?? 0, high: sizes[index] ?? 0 } : { low, high };
}

/**
 * Moves the handle after panel `index` by `delta`. Only its two neighbours change. A panel that may collapse
 * does so once it is pushed past half of its smallest size.
 */
export function resizePanels(
  sizes: readonly number[],
  limits: readonly PanelLimits[],
  index: number,
  delta: number
): number[] {
  const [before, after] = [limits[index], limits[index + 1]];
  if (before === undefined || after === undefined) return [...sizes];
  const from = sizes[index] ?? 0;
  const total = from + (sizes[index + 1] ?? 0);
  const { low, high } = reach(sizes, limits, index);
  const wanted = from + delta;
  let next = clamp(wanted, low, high);
  if (before.collapsible && wanted < before.min / 2) next = 0;
  else if (after.collapsible && total - wanted < after.min / 2) next = total;
  return sizes.map((size, at) => (at === index ? next : at === index + 1 ? total - next : size));
}
