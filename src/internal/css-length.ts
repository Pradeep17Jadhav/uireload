/** A length prop as CSS: a number means pixels and a string is used as written. */
export function cssLength(value: number | string | undefined): string | undefined {
  return typeof value === "number" ? `${value}px` : value;
}
