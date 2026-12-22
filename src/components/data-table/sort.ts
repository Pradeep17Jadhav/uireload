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

/** Rows in the order of a sort. Rows with equal values keep the order they came in. */
export function sortRows<Row>(
  rows: readonly Row[],
  columns: readonly DataTableColumn<Row>[],
  sort: DataTableSort | null,
  locale: string | undefined
): readonly Row[] {
  const column = sort === null ? undefined : columns.find((entry) => entry.id === sort.id);
  if (sort === null || column === undefined) return rows;
  const flip = sort.direction === "desc" ? -1 : 1;

  if (column.compare !== undefined) {
    const { compare } = column;
    return [...rows].sort((a, b) => compare(a, b) * flip);
  }

  /* `numeric` puts "Item 9" before "Item 10". */
  const text = new Intl.Collator(locale, { numeric: true, sensitivity: "base" });
  return rows
    .map((row) => ({ row, value: valueOf(row, column) }))
    .sort((a, b) => {
      /* Missing values go last in both directions, because they are never what is looked for. */
      const missingA = isMissing(a.value);
      const missingB = isMissing(b.value);
      if (missingA || missingB) return Number(missingA) - Number(missingB);
      /* A column that mixes text and numbers sorts as text. As numbers "n/a" would compare to nothing. */
      if (typeof a.value === "string" || typeof b.value === "string") {
        return text.compare(String(a.value), String(b.value)) * flip;
      }
      return (Number(a.value) - Number(b.value)) * flip;
    })
    .map((entry) => entry.row);
}
