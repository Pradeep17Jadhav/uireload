import type { HTMLAttributes, ReactElement, ReactNode, Ref } from "react";
import type { Messages } from "../../i18n";
import type { PartClassNames } from "../../types";
import type { PaginationProps } from "../pagination";

/** A value that can be sorted without help. */
export type DataTableValue = string | number | boolean | Date | null | undefined;

/** Which column the rows are sorted by, and which way. */
export interface DataTableSort {
  /** The column's `id`. */
  id: string;
  /** Ascending or descending. */
  direction: "asc" | "desc";
}

/** One column. */
export interface DataTableColumn<Row = unknown> {
  /** Stable identity. The row's property of the same name is the value, unless `value` says otherwise. */
  id: string;
  /** The heading. */
  header: ReactNode;
  /** Reads the value from a row, for sorting and for the cell. */
  value?: ((row: Row) => DataTableValue) | undefined;
  /** Draws the cell. The value as text by default. */
  cell?: ((row: Row, index: number) => ReactNode) | undefined;
  /** What the column is called, for the handle that moves it, when `header` is not text. Its `id` by default. */
  textValue?: string | undefined;
  /** Lets the user sort by this column. @default false */
  sortable?: boolean | undefined;
  /** Compares two rows, ascending. By value when left out: numbers, dates and text each in their own way. */
  compare?: ((a: Row, b: Row) => number) | undefined;
  /** Direction of the first press on the heading. @default "asc" */
  firstDirection?: "asc" | "desc" | undefined;
  /** Where the cells line up. Use `end` for numbers. @default "start" */
  align?: "start" | "center" | "end" | undefined;
  /** Width of the column, such as `120` or `"30%"`. A number is pixels. */
  width?: number | string | undefined;
  /** Narrowest the column gets before the table scrolls. A number is pixels. */
  minWidth?: number | string | undefined;
  /** Cuts long text with an ellipsis. Set a `width` or `minWidth` with it. @default false */
  noWrap?: boolean | undefined;
  /** Marks the column that names the row, so that a screen reader reads it with every cell. The first by default. */
  rowHeader?: boolean | undefined;
  /** A total under the column. A function gets every row, not only the page. */
  footer?: ReactNode | ((rows: readonly Row[]) => ReactNode) | undefined;
  /**
   * Takes the column out of the table when the table itself is narrower than this breakpoint. With
   * `narrowColumns="below"` its values go under the row.
   */
  hideBelow?: "sm" | "md" | "lg" | undefined;
}

/** Inner parts of a data table, for `classNames`. */
export type DataTablePart =
  | "root"
  | "header"
  | "heading"
  | "title"
  | "description"
  | "actions"
  | "selection"
  | "container"
  | "table"
  | "head"
  | "row"
  | "cell"
  | "below"
  | "detail"
  | "empty"
  | "footer"
  | "page-size"
  | "range"
  | "pagination";

export interface DataTableOwnProps<Row = unknown> {
  /** The columns, in order. */
  columns: readonly DataTableColumn<Row>[];
  /** The data. With `rowCount` set, only the rows of the current page. */
  rows: readonly Row[];
  /** Identity of a row. Its `id` property by default, or its position. */
  getRowId?: ((row: Row, index: number) => string) | undefined;
  /** Accessible name of the table. Needed when there is no `title`. */
  label?: string | undefined;
  /** Heading above the table. */
  title?: ReactNode | undefined;
  /** Text under the heading. */
  description?: ReactNode | undefined;
  /** Controls beside the heading, such as a `SearchField` or a `Button`. */
  actions?: ReactNode | undefined;
  /** Element of the heading. Pick the rank the page needs. @default "h2" */
  titleAs?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | undefined;

  /** The sort, when controlled. `null` keeps the order of `rows`. */
  sort?: DataTableSort | null | undefined;
  /** The sort to start with, when uncontrolled. */
  defaultSort?: DataTableSort | null | undefined;
  /** Called with the new sort. A third press on a heading gives `null`. */
  onSortChange?: ((sort: DataTableSort | null) => void) | undefined;
  /** `server` leaves the order of `rows` alone, because you fetch them sorted. @default "client" */
  sortMode?: "client" | "server" | undefined;

  /** Adds a column of checkboxes. `single` keeps one row at a time. @default "none" */
  selectionMode?: "none" | "single" | "multiple" | undefined;
  /** Ids of the selected rows, when controlled. */
  selected?: readonly string[] | undefined;
  /** Ids of the rows selected to start with, when uncontrolled. */
  defaultSelected?: readonly string[] | undefined;
  /** Called with the ids of the selected rows. They stay selected across pages. */
  onSelectedChange?: ((selected: string[]) => void) | undefined;
  /** Whether a row can be selected. */
  isRowSelectable?: ((row: Row) => boolean) | undefined;
  /** Controls for the selected rows. They take the place of the heading while there is a selection. */
  selectionActions?: ReactNode | ((selected: readonly string[]) => ReactNode) | undefined;

  /** Rows per page. Leave it out to show them all. When controlled, pass `onPageSizeChange` too. */
  pageSize?: number | undefined;
  /** Rows per page to start with, when uncontrolled. */
  defaultPageSize?: number | undefined;
  /** Called with the new number of rows per page. */
  onPageSizeChange?: ((pageSize: number) => void) | undefined;
  /** Offers these page sizes in a select. */
  pageSizeOptions?: readonly number[] | undefined;
  /** The page, counted from 0, when controlled. */
  page?: number | undefined;
  /** The page to start on, counted from 0, when uncontrolled. @default 0 */
  defaultPage?: number | undefined;
  /** Called with the new page, counted from 0. */
  onPageChange?: ((page: number) => void) | undefined;
  /** Rows on the server. Set it when `rows` holds one page of a longer list. */
  rowCount?: number | undefined;
  /** Passed on to the `Pagination` under the table. */
  paginationProps?: Partial<PaginationProps> | undefined;

  /** Placeholder rows while there is no data yet, a bar over the rows that are there. @default false */
  loading?: boolean | undefined;
  /** Placeholder rows shown while loading. The page size by default, up to 10. */
  loadingRows?: number | undefined;
  /** Shown in place of the rows when there are none. An `EmptyState` fits. */
  empty?: ReactNode | undefined;
  /** Shown in place of the rows when they could not be loaded. */
  error?: ReactNode | undefined;

  /** Makes rows clickable. The row's name becomes a button, for the keyboard. */
  onRowClick?: ((row: Row) => void) | undefined;
  /** Content under a row, behind a button that opens it. Return `null` for a row without any. */
  renderDetail?: ((row: Row) => ReactNode) | undefined;
  /** Ids of the rows whose detail is open, when controlled. */
  expanded?: readonly string[] | undefined;
  /** Ids of the rows whose detail starts open, when uncontrolled. */
  defaultExpanded?: readonly string[] | undefined;
  /** Called with the ids of the rows whose detail is open. */
  onExpandedChange?: ((expanded: string[]) => void) | undefined;
  /** Extra props for a row, such as a `className` or a `data-*` attribute. */
  getRowProps?: ((row: Row, index: number) => HTMLAttributes<HTMLTableRowElement>) | undefined;

  /**
   * What happens to columns with `hideBelow` when the table is too narrow for them. `hide` leaves them out,
   * and `below` shows their values under the row, each with its heading.
   *
   * @default "hide"
   */
  narrowColumns?: "hide" | "below" | undefined;
  /**
   * Adds a handle to each row, to drag it or to move it with the arrow keys. Called with the ids of all
   * `rows` in their new order. The handles rest while the table is sorted, because a row has no place of its
   * own then.
   */
  onRowsReorder?: ((ids: string[]) => void) | undefined;
  /**
   * Adds a handle to each heading, to drag the column or to move it with the arrow keys. Called with the ids
   * of all `columns` in their new order.
   */
  onColumnsReorder?: ((ids: string[]) => void) | undefined;
  /** Ids of columns to leave out, for a column picker of your own. */
  hiddenColumns?: readonly string[] | undefined;
  /** Height of the rows. @default "md" */
  size?: "sm" | "md" | undefined;
  /** Shades every other row. @default false */
  striped?: boolean | undefined;
  /** Shades the row under the pointer. On by itself when rows can be clicked. @default false */
  hover?: boolean | undefined;
  /** Draws lines between columns. @default false */
  bordered?: boolean | undefined;
  /** Tallest the table gets before it scrolls under its headings. A number is pixels. */
  maxHeight?: number | string | undefined;
  /** Keeps the first column in view when the table scrolls sideways. @default false */
  stickyFirstColumn?: boolean | undefined;
  /** Locale for sorting text and writing numbers. The browser's by default. */
  locale?: string | undefined;
  /** Replaces the built-in strings, by key. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<DataTablePart> | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLDivElement> | undefined;
}

export type DataTableProps<Row = unknown> = DataTableOwnProps<Row> &
  Omit<HTMLAttributes<HTMLDivElement>, keyof DataTableOwnProps<Row> | "children">;

/** The component's type, which keeps the row type for `columns` and callbacks. */
export type DataTableComponent = (<Row>(props: DataTableProps<Row>) => ReactElement | null) & {
  displayName?: string;
};
