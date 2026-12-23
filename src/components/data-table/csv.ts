/** Rows as a CSV file. No React here. */

import { valueOf } from "./sort";
import type { DataTableColumn, DataTableValue } from "./data-table.types";

function textOf(value: DataTableValue): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "";
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? "" : value.toISOString();
  /* A spreadsheet runs a text that starts like a formula, and the text may be a stranger's. */
  if (typeof value === "string" && /^[=+\-@\t\r]/.test(value)) return `'${value}`;
  return String(value);
}

const quote = (text: string): string =>
  /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;

/**
 * Rows as CSV text, with a line of headings. Values are written plainly, so that a spreadsheet reads numbers
 * and dates as such.
 *
 * @example
 * ```ts
 * import { downloadCsv, toCsv } from "uireload/components/data-table";
 *
 * downloadCsv("orders.csv", toCsv(orders, columns));
 * ```
 */
export function toCsv<Row>(rows: readonly Row[], columns: readonly DataTableColumn<Row>[]): string {
  const written = columns.filter((column) => column.exportable !== false);
  const headings = written.map(
    (column) => column.textValue ?? (typeof column.header === "string" ? column.header : column.id)
  );
  return [
    headings.map((heading) => quote(textOf(heading))),
    ...rows.map((row) =>
      written.map((column) =>
        quote(
          textOf(column.exportValue === undefined ? valueOf(row, column) : column.exportValue(row))
        )
      )
    ),
  ]
    .map((cells) => cells.join(","))
    .join("\r\n");
}

/** Saves CSV text as a file on the user's device. */
export function downloadCsv(fileName: string, csv: string): void {
  /* The mark at the start tells Excel that the text is UTF-8. */
  const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = /\.csv$/i.test(fileName) ? fileName : `${fileName}.csv`;
  link.click();
  /* The browser reads the address after the click. */
  setTimeout(() => URL.revokeObjectURL(url), 0);
}
