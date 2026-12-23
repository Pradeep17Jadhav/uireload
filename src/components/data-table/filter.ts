/** Which rows fit the filters. No React here. */

import { foldText, fromISO, toISO } from "../../internal";
import { valueOf } from "./sort";
import type {
  DataTableColumn,
  DataTableFilterCondition,
  DataTableFilterRange,
  DataTableFilterValue,
  DataTableFilters,
  DataTableValue,
} from "./data-table.types";

export function isCondition(value: DataTableFilterValue): value is DataTableFilterCondition {
  return typeof value === "object" && "operator" in value;
}

export function isRange(value: DataTableFilterValue): value is DataTableFilterRange {
  return typeof value === "object" && !Array.isArray(value) && !isCondition(value);
}

/** Whether an operator compares with something, or only looks at the cell. */
export const needsValue = (operator: DataTableFilterCondition["operator"]): boolean =>
  operator !== "empty" && operator !== "notEmpty";

/** Whether a filter leaves anything out. An empty one is no filter. */
export function isSet(value: DataTableFilterValue | undefined): value is DataTableFilterValue {
  if (value === undefined) return false;
  if (typeof value === "string") return value.trim() !== "";
  if (typeof value === "boolean") return true;
  if (isCondition(value)) {
    return !needsValue(value.operator) || String(value.value ?? "").trim() !== "";
  }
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

const isBlank = (value: DataTableValue): boolean =>
  value === null || value === undefined || value === "" || Number.isNaN(value);

function meets(
  value: DataTableValue,
  { operator, value: typed }: DataTableFilterCondition,
  asText: (value: DataTableValue) => string
): boolean {
  if (operator === "empty") return isBlank(value);
  if (operator === "notEmpty") return !isBlank(value);
  if (typeof value === "number" && operator === "equals") return value === Number(typed);
  const text = foldText(value instanceof Date ? (dayOf(value) ?? "") : asText(value));
  const wanted = foldText(String(typed ?? "").trim());
  switch (operator) {
    case "equals":
      return text === wanted;
    case "startsWith":
      return text.startsWith(wanted);
    case "endsWith":
      return text.endsWith(wanted);
    case "notContains":
      return !text.includes(wanted);
    default:
      return text.includes(wanted);
  }
}

function fits(
  value: DataTableValue,
  filter: DataTableFilterValue,
  asText: (value: DataTableValue) => string
): boolean {
  if (typeof filter === "string") return foldText(asText(value)).includes(foldText(filter.trim()));
  if (typeof filter === "boolean") return Boolean(value) === filter;
  if (isCondition(filter)) return meets(value, filter, asText);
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

/**
 * Says whether a row fits every filter and every word of the search. `null` when nothing is filtered, so
 * that the rows can be passed on as they are.
 */
export function rowTest<Row>(
  columns: readonly DataTableColumn<Row>[],
  filters: DataTableFilters,
  search: string,
  asText: (value: DataTableValue) => string
): ((row: Row) => boolean) | null {
  const active = columns.flatMap((column) => {
    const value = filters[column.id];
    return isSet(value) ? [{ column, value }] : [];
  });
  const words = foldText(search.trim()).split(/\s+/).filter(Boolean);
  if (active.length === 0 && words.length === 0) return null;
  const searched = columns.filter((column) => column.searchable !== false);
  return (row) => {
    const isFit = active.every(
      ({ column, value }) =>
        column.filterWith?.(row, value) ?? fits(valueOf(row, column), value, asText)
    );
    if (!isFit || words.length === 0) return isFit;
    const text = foldText(searched.map((column) => asText(valueOf(row, column))).join("\n"));
    return words.every((word) => text.includes(word));
  };
}
