/** Rows in rows and rows in groups, and the lines a table draws for them. No React here. */

import type { ReactNode } from "react";
import { choiceOf } from "./filter";
import { collatorFor, compareValues, sortEntries, valueOf } from "./sort";
import type { DataTableColumn, DataTableSort, DataTableValue } from "./data-table.types";

/** A row with its identity, and the rows inside it. */
export interface RowEntry<Row> {
  row: Row;
  id: string;
  children: readonly RowEntry<Row>[];
  /** It is only there for a row inside it that was looked for, so it has to be open. */
  isForMatch?: boolean;
}

/** Rows with the same value in a column. */
export interface RowGroup<Row> {
  id: string;
  column: DataTableColumn<Row>;
  value: DataTableValue;
  /** Every row in it, also those in groups inside it. */
  entries: readonly RowEntry<Row>[];
  groups: readonly RowGroup<Row>[];
}

/** What one line of the table is. */
export type Line<Row> =
  | {
      kind: "row";
      key: string;
      entry: RowEntry<Row>;
      depth: number;
      isOpen: boolean;
      /** Its place among the lines that are rows, which the stripes and `cell` go by. */
      index: number;
    }
  | { kind: "group"; key: string; group: RowGroup<Row>; depth: number; isOpen: boolean };

export function defaultRowId(row: unknown, index: number): string {
  const id =
    typeof row === "object" && row !== null ? (row as Record<string, unknown>)["id"] : undefined;
  return typeof id === "string" || typeof id === "number" ? String(id) : String(index);
}

export function identify<Row>(
  rows: readonly Row[],
  getRowId: ((row: Row, index: number) => string) | undefined,
  getSubRows: ((row: Row) => readonly Row[] | undefined) | undefined,
  parent = ""
): readonly RowEntry<Row>[] {
  return rows.map((row, index) => {
    const own = (getRowId ?? defaultRowId)(row, index);
    /* A row inside another that is known by its position only is known by both positions. */
    const id = getRowId === undefined && own === String(index) ? `${parent}${own}` : own;
    return {
      row,
      id,
      children:
        getSubRows === undefined
          ? []
          : identify(getSubRows(row) ?? [], getRowId, getSubRows, `${id}.`),
    };
  });
}

/** Every entry, with those inside others. */
export function flat<Row>(entries: readonly RowEntry<Row>[]): readonly RowEntry<Row>[] {
  return entries.some((entry) => entry.children.length > 0)
    ? entries.flatMap((entry) => [entry, ...flat(entry.children)])
    : entries;
}

/** The entries that fit. One that does not fit stays for the sake of a fitting one inside it. */
export function filterEntries<Row>(
  entries: readonly RowEntry<Row>[],
  test: ((row: Row) => boolean) | null
): readonly RowEntry<Row>[] {
  if (test === null) return entries;
  return entries.flatMap((entry) => {
    if (test(entry.row)) return [entry];
    const children = filterEntries(entry.children, test);
    return children.length === 0 ? [] : [{ ...entry, children, isForMatch: true }];
  });
}

export function sortTree<Row>(
  entries: readonly RowEntry<Row>[],
  columns: readonly DataTableColumn<Row>[],
  sorts: readonly DataTableSort[],
  locale: string | undefined
): readonly RowEntry<Row>[] {
  if (sorts.length === 0) return entries;
  return sortEntries(entries, columns, sorts, locale).map((entry) =>
    entry.children.length === 0
      ? entry
      : { ...entry, children: sortTree(entry.children, columns, sorts, locale) }
  );
}

export function groupEntries<Row>(
  entries: readonly RowEntry<Row>[],
  by: readonly DataTableColumn<Row>[],
  sorts: readonly DataTableSort[],
  locale: string | undefined,
  parent = ""
): readonly RowGroup<Row>[] {
  const [column, ...inner] = by;
  if (column === undefined) return [];
  const found = new Map<string, { value: DataTableValue; entries: RowEntry<Row>[] }>();
  for (const entry of entries) {
    const value =
      column.groupValue === undefined ? valueOf(entry.row, column) : column.groupValue(entry.row);
    const choice = choiceOf(value);
    const group = found.get(choice);
    if (group === undefined) found.set(choice, { value, entries: [entry] });
    else group.entries.push(entry);
  }
  const groups = [...found].map(([choice, group]) => {
    const id = `${parent}${column.id}=${choice}`;
    return {
      id,
      column,
      value: group.value,
      entries: group.entries,
      groups: groupEntries(group.entries, inner, sorts, locale, `${id}/`),
    };
  });
  /* The rows come sorted, so with a sort on this column the groups are in order already. */
  if (sorts.some((sort) => sort.id === column.id)) return groups;
  const text = collatorFor(locale);
  return groups.sort((a, b) => compareValues(a.value, b.value, text));
}

/** The lines for some entries or groups, without what is inside a closed one. */
export function linesOf<Row>(
  entries: readonly RowEntry<Row>[],
  groups: readonly RowGroup<Row>[] | null,
  isGroupOpen: (id: string) => boolean,
  isRowOpen: (id: string) => boolean
): Line<Row>[] {
  const lines: Line<Row>[] = [];
  let index = 0;
  const addRows = (some: readonly RowEntry<Row>[], depth: number): void => {
    for (const entry of some) {
      const isOpen =
        entry.children.length > 0 && (entry.isForMatch === true || isRowOpen(entry.id));
      lines.push({ kind: "row", key: entry.id, entry, depth, isOpen, index });
      index += 1;
      if (isOpen) addRows(entry.children, depth + 1);
    }
  };
  const addGroups = (some: readonly RowGroup<Row>[], depth: number): void => {
    for (const group of some) {
      const isOpen = isGroupOpen(group.id);
      lines.push({ kind: "group", key: `group:${group.id}`, group, depth, isOpen });
      if (!isOpen) continue;
      if (group.groups.length > 0) addGroups(group.groups, depth + 1);
      else addRows(group.entries, depth + 1);
    }
  };
  if (groups === null) addRows(entries, 0);
  else addGroups(groups, 0);
  return lines;
}

/** What a group shows in a column. */
export function aggregateOf<Row>(
  rows: readonly Row[],
  column: DataTableColumn<Row>,
  written: (value: DataTableValue) => string,
  locale: string | undefined
): ReactNode {
  const { aggregate } = column;
  if (aggregate === undefined) return null;
  if (typeof aggregate === "function") return aggregate(rows);
  const values = rows
    .map((row) => valueOf(row, column))
    .filter((value) => value !== null && value !== undefined && value !== "");
  if (aggregate === "count") return written(values.length);
  if (values.length === 0) return null;
  if (aggregate === "min" || aggregate === "max") {
    const text = collatorFor(locale);
    const flip = aggregate === "max" ? -1 : 1;
    return written(
      values.reduce((best, value) => (compareValues(value, best, text, flip) < 0 ? value : best))
    );
  }
  const numbers = values.map(Number).filter((value) => !Number.isNaN(value));
  if (numbers.length === 0) return null;
  const sum = numbers.reduce((total, value) => total + value, 0);
  /* 0.1 + 0.2 is not 0.3 for a computer. Nobody wants to read the difference. */
  const plain = (value: number): number => Number(value.toPrecision(12));
  return written(plain(aggregate === "sum" ? sum : sum / numbers.length));
}
