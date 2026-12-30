import { numberFormat } from "./intl";
/** Checks on files. No React here. */

/** Whether a file is of a kind that an HTML `accept` list allows. */
export function accepts(file: File, accept: string | undefined): boolean {
  const kinds = (accept ?? "")
    .split(",")
    .map((kind) => kind.trim().toLowerCase())
    .filter((kind) => kind !== "");
  if (kinds.length === 0 || kinds.includes("*/*") || kinds.includes("*")) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return kinds.some((kind) => {
    if (kind.startsWith(".")) return name.endsWith(kind);
    if (kind.endsWith("/*")) return type.startsWith(kind.slice(0, -1));
    return type === kind;
  });
}

const UNITS = ["byte", "kilobyte", "megabyte", "gigabyte", "terabyte"] as const;

/** A size in bytes in the largest unit that keeps it above one: "1.4 MB". */
export function formatSize(bytes: number, locale: string | undefined): string {
  let size = bytes;
  let unit = 0;
  /* From 999.5 it would be rounded to a thousand of the smaller unit. */
  while (size >= (unit === 0 ? 1000 : 999.5) && unit < UNITS.length - 1) {
    size /= 1000;
    unit += 1;
  }
  return numberFormat(locale, {
    style: "unit",
    unit: UNITS[unit] ?? "byte",
    maximumFractionDigits: size < 10 && unit > 0 ? 1 : 0,
  }).format(size);
}

/** The same file picked twice has the same name, size and time of change. */
export function sameFile(a: File | undefined, b: File): boolean {
  return (
    a !== undefined && a.name === b.name && a.size === b.size && a.lastModified === b.lastModified
  );
}
