/** Which rows fit the filters. No React here. */

import { foldText, fromISO, toISO } from "../../internal";
import { valueOf } from "./sort";
import type {
  DataTableColumn,
  DataTableFilterRange,
  DataTableFilterValue,
  DataTableFilters,
  DataTableValue,
} from "./data-table.types";

export function isRange(value: DataTableFilterValue): value is DataTableFilterRange {
  return typeof value === "object" && !Array.isArray(value);
}

/** Whether a filter leaves anything out. An empty one is no filter. */
export function isSet(value: DataTableFilterValue | undefined): value is DataTableFilterValue {
  if (value === undefined) return false;
  if (typeof value === "string") return value.trim() !== "";
  if (typeof value === "boolean") return true;
  if (isRange(value)) return value.from !== undefined || value.to !== undefined;
  return value.length > 0;
}

/** The day of a value, `YYYY-MM-DD`. A `Date` in the reader's time, and a text as it is written. */
export function dayOf(value: DataTableValue): string | null {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime())
      ? null
      : toISO(new Date(Date.UTC(value.getFullYear(), value.getMonth(), value.getDate())));
  }
  const day = typeof value === "string" ? value.slice(0, 10) : null;
  return fromISO(day) === null ? null : day;
}

/** What a value is called among the choices of a `select` filter. */
export function choiceOf(value: DataTableValue): string {
  return value === null || value === undefined
    ? ""
    : value instanceof Date
      ? (dayOf(value) ?? "")
      : String(value);
}

function fits(
  value: DataTableValue,
  filter: DataTableFilterValue,
  asText: (value: DataTableValue) => string
): boolean {
  if (typeof filter === "string") return foldText(asText(value)).includes(foldText(filter.trim()));
  if (typeof filter === "boolean") return Boolean(value) === filter;
  if (!isRange(filter)) return filter.includes(choiceOf(value));
  const { from, to } = filter;
  if (typeof from === "string" || typeof to === "string") {
    const day = dayOf(value);
    if (day === null) return false;
    return (from === undefined || day >= String(from)) && (to === undefined || day <= String(to));
  }
  if (value === null || value === undefined || value === "") return false;
  const number = Number(value);
  if (Number.isNaN(number)) return false;
  return (from === undefined || number >= from) && (to === undefined || number <= to);
}

export function filterRows<Row, Entry extends { row: Row }>(
  entries: readonly Entry[],
  columns: readonly DataTableColumn<Row>[],
  filters: DataTableFilters,
  asText: (value: DataTableValue) => string
): readonly Entry[] {
  const active = columns.flatMap((column) => {
    const value = filters[column.id];
    return isSet(value) ? [{ column, value }] : [];
  });
  if (active.length === 0) return entries;
  return entries.filter(({ row }) =>
    active.every(
      ({ column, value }) =>
        column.filterWith?.(row, value) ?? fits(valueOf(row, column), value, asText)
    )
  );
}
