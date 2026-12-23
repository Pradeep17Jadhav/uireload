/** Ordering rows. No React here. */

import type { DataTableColumn, DataTableSort, DataTableValue } from "./data-table.types";

/** The value of a column in a row: `value`, or the property named like the column. */
export function valueOf<Row>(row: Row, column: DataTableColumn<Row>): DataTableValue {
  if (column.value !== undefined) return column.value(row);
  return typeof row === "object" && row !== null
    ? ((row as Record<string, unknown>)[column.id] as DataTableValue)
    : undefined;
}

function isMissing(value: DataTableValue): boolean {
  return value === null || value === undefined || value === "" || Number.isNaN(value);
}

/**
 * Compares two values, ascending, with missing ones last. `flip` turns the order around, but not for missing
 * values: they are never what is looked for.
 */
export function compareValues(
  a: DataTableValue,
  b: DataTableValue,
  text: Intl.Collator,
  flip = 1
): number {
  const missingA = isMissing(a);
  const missingB = isMissing(b);
  if (missingA || missingB) return Number(missingA) - Number(missingB);
  /* A column that mixes text and numbers sorts as text. As numbers "n/a" would compare to nothing. */
  if (typeof a === "string" || typeof b === "string") {
    return text.compare(String(a), String(b)) * flip;
  }
  return (Number(a) - Number(b)) * flip;
}

/** `numeric` puts "Item 9" before "Item 10". */
export const collatorFor = (locale: string | undefined): Intl.Collator =>
  new Intl.Collator(locale, { numeric: true, sensitivity: "base" });

/**
 * Rows in the order of a sort, by its first column and then by the next. Rows with equal values keep the
 * order they came in.
 */
export function sortEntries<Row, Entry extends { row: Row }>(
  entries: readonly Entry[],
  columns: readonly DataTableColumn<Row>[],
  sorts: readonly DataTableSort[],
  locale: string | undefined
): readonly Entry[] {
  const keys = sorts.flatMap((sort) => {
    const column = columns.find((other) => other.id === sort.id);
    return column === undefined ? [] : [{ column, flip: sort.direction === "desc" ? -1 : 1 }];
  });
  if (keys.length === 0) return entries;
  const text = collatorFor(locale);
  return entries
    .map((entry) => ({ entry, values: keys.map(({ column }) => valueOf(entry.row, column)) }))
    .sort((a, b) => {
      for (const [index, { column, flip }] of keys.entries()) {
        const order =
          column.compare === undefined
            ? compareValues(a.values[index], b.values[index], text, flip)
            : column.compare(a.entry.row, b.entry.row) * flip;
        if (order !== 0) return order;
      }
      return 0;
    })
    .map(({ entry }) => entry);
}
