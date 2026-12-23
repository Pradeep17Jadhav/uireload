/** Which columns are drawn, and in what order. No React here. */

import type {
  DataTableColumn,
  DataTableColumnGroup,
  DataTablePinnedColumns,
} from "./data-table.types";

export type Pin = "start" | "end";

/** A column that is drawn, with the side it stays at while the others scroll. */
export interface PlacedColumn<Row> {
  column: DataTableColumn<Row>;
  pin: Pin | undefined;
}

export function nameOfColumn<Row>(column: DataTableColumn<Row> | undefined): string {
  return (
    column?.textValue ?? (typeof column?.header === "string" ? column.header : (column?.id ?? ""))
  );
}

/** The columns that are not hidden, with the pinned ones at the ends. */
export function placeColumns<Row>(
  columns: readonly DataTableColumn<Row>[],
  hidden: readonly string[],
  pinned: DataTablePinnedColumns
): readonly PlacedColumn<Row>[] {
  const shown = columns.filter((column) => !hidden.includes(column.id));
  const at = (pin: Pin): readonly PlacedColumn<Row>[] =>
    (pinned[pin] ?? []).flatMap((id) => {
      const column = shown.find((other) => other.id === id);
      return column === undefined ? [] : [{ column, pin }];
    });
  const start = at("start");
  const end = at("end").filter(({ column }) => !start.some((other) => other.column === column));
  const isPinned = new Set([...start, ...end].map(({ column }) => column));
  return [
    ...start,
    ...shown
      .filter((column) => !isPinned.has(column))
      .map((column) => ({ column, pin: undefined })),
    ...end,
  ];
}

export function pinColumn(
  pinned: DataTablePinnedColumns,
  id: string,
  pin: Pin | undefined
): DataTablePinnedColumns {
  const start = (pinned.start ?? []).filter((other) => other !== id);
  const end = (pinned.end ?? []).filter((other) => other !== id);
  return {
    start: pin === "start" ? [...start, id] : start,
    end: pin === "end" ? [id, ...end] : end,
  };
}

/** One heading over the columns from here on, or none. */
export interface HeadingSpan {
  key: string;
  group: DataTableColumnGroup | undefined;
  span: number;
  pin: Pin | undefined;
  /** Where the first of its columns stands. */
  from: number;
}

export function spansOf<Row>(
  columns: readonly PlacedColumn<Row>[],
  groups: readonly DataTableColumnGroup[]
): readonly HeadingSpan[] {
  const spans: HeadingSpan[] = [];
  for (const [index, { column, pin }] of columns.entries()) {
    const group = groups.find((other) => other.columns.includes(column.id));
    const last = spans.at(-1);
    /* A heading over pinned and other columns could not stay and scroll at once. */
    if (last !== undefined && last.group === group && last.pin === pin) last.span += 1;
    else spans.push({ key: column.id, group, span: 1, pin, from: index });
  }
  return spans;
}
