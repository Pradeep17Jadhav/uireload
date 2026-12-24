import type { HTMLAttributes, ReactElement, ReactNode, Ref } from "react";
import type { Messages } from "../../i18n";
import type { PartClassNames } from "../../types";
import type { MenuEntry } from "../menu";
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

/** The lowest and the highest value that fit, both included: numbers, or days as `YYYY-MM-DD`. */
export interface DataTableFilterRange {
  from?: number | string | undefined;
  to?: number | string | undefined;
}

/** How a value is compared with what was typed. `empty` and `notEmpty` need no value. */
export type DataTableFilterOperator =
  "contains" | "notContains" | "equals" | "startsWith" | "endsWith" | "empty" | "notEmpty";

/** A filter with a comparison of its own, from a column with `filterOperators`. */
export interface DataTableFilterCondition {
  operator: DataTableFilterOperator;
  value?: string | number | undefined;
}

/**
 * What a column is filtered by: a text to contain, the chosen values, yes or no, a range, or a comparison.
 * Its kind follows the `filter` of the column.
 */
export type DataTableFilterValue =
  string | readonly string[] | boolean | DataTableFilterRange | DataTableFilterCondition;

/** The filters that are set, by the `id` of their column. */
export type DataTableFilters = Readonly<Record<string, DataTableFilterValue | undefined>>;

/** One choice of a `select` filter. */
export interface DataTableFilterOption {
  /** The value in the rows. */
  value: string;
  /** What it is called. */
  label: string;
}

/** Ids of columns that stay in view while the others scroll sideways, in the order they stand. */
export interface DataTablePinnedColumns {
  /** Ids of the columns kept at the start. */
  start?: readonly string[] | undefined;
  /** Ids of the columns kept at the end. */
  end?: readonly string[] | undefined;
}

/** Everything a person can set on a table, to save it and to bring it back. It is plain JSON. */
export interface DataTableView {
  /** The sorts, the first one first. */
  sorts?: readonly DataTableSort[] | undefined;
  /** The filters, by column. */
  filters?: DataTableFilters | undefined;
  /** The words searched for. */
  search?: string | undefined;
  /** Ids of the columns that are left out. */
  hiddenColumns?: readonly string[] | undefined;
  /** Ids of the columns kept in view. */
  pinnedColumns?: DataTablePinnedColumns | undefined;
  /** Widths in pixels, by column. */
  columnWidths?: Readonly<Record<string, number>> | undefined;
  /** Ids of the columns the rows are grouped by, the outer one first. */
  groupBy?: readonly string[] | undefined;
  /** Height of the rows. */
  size?: "sm" | "md" | undefined;
  /** Rows per page. */
  pageSize?: number | undefined;
}

/** A heading over several columns that stand together. */
export interface DataTableColumnGroup {
  /** Stable identity. */
  id: string;
  /** The heading. */
  header: ReactNode;
  /** Ids of the columns under it. Where they do not stand together, the heading is repeated. */
  columns: readonly string[];
}

/** How a group sums up a column: a built-in way, or a function of its rows. */
export type DataTableAggregate<Row> =
  "sum" | "average" | "min" | "max" | "count" | ((rows: readonly Row[]) => ReactNode);

/** One cell that was edited. */
export interface DataTableCellEdit<Row = unknown> {
  row: Row;
  rowId: string;
  columnId: string;
  /** The new value: text, a number, `YYYY-MM-DD`, or true or false, as the editor gives it. */
  value: DataTableValue;
  previous: DataTableValue;
}

/** What `renderEditor` gets. */
export interface DataTableEditorProps<Row = unknown> {
  row: Row;
  value: DataTableValue;
  /** Changes the value without saving it. */
  onChange: (value: DataTableValue) => void;
  /** Saves a value, or the one of the last `onChange`. */
  commit: (value?: DataTableValue) => void;
  /** Leaves the cell as it was. */
  cancel: () => void;
  invalid: boolean;
  saving: boolean;
  /** Accessible name for the field. */
  label: string;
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
  /**
   * Puts a filter in the heading: `text` for what a cell contains, `select` for a few values to tick,
   * `number` and `date` for a range, and `boolean` for yes or no.
   */
  filter?: "text" | "select" | "number" | "date" | "boolean" | undefined;
  /**
   * Lets the user pick how to compare, such as "starts with" or "is empty". For `text`, `number` and `date`.
   *
   * @default false
   */
  filterOperators?: boolean | undefined;
  /** The choices of `select`. The values in the rows by default. Give them when a server filters. */
  filterOptions?: readonly DataTableFilterOption[] | undefined;
  /** Decides whether a row fits, in place of the built-in comparison. */
  filterWith?: ((row: Row, value: DataTableFilterValue) => boolean) | undefined;
  /** Draws a filter of your own in the panel. Use it with `filterWith`. */
  renderFilter?:
    | ((props: {
        value: DataTableFilterValue | undefined;
        onChange: (value: DataTableFilterValue | undefined) => void;
      }) => ReactNode)
    | undefined;
  /** Whether `searchable` looks in this column. @default true */
  searchable?: boolean | undefined;
  /** Offers "Group by" in the menu of the heading. @default false */
  groupable?: boolean | undefined;
  /** The value that rows are grouped by, such as the month of a date. The value of the column by default. */
  groupValue?: ((row: Row) => DataTableValue) | undefined;
  /** Draws the name of a group. The value as text by default. */
  renderGroup?: ((value: DataTableValue, rows: readonly Row[]) => ReactNode) | undefined;
  /** What the row of a group shows in this column. */
  aggregate?: DataTableAggregate<Row> | undefined;
  /** Whether the menu of the heading offers to pin it. @default true */
  pinnable?: boolean | undefined;
  /** Whether its cells can be edited. Needs `onCellEdit` on the table. @default false */
  editable?: boolean | ((row: Row) => boolean) | undefined;
  /** The field that edits a cell. `text` by default, or the kind of `filter`. */
  editor?: "text" | "number" | "select" | "date" | "boolean" | undefined;
  /** The choices of a `select` editor. The `filterOptions` by default. */
  editorOptions?: readonly DataTableFilterOption[] | undefined;
  /** Draws an editor of your own. */
  renderEditor?: ((props: DataTableEditorProps<Row>) => ReactNode) | undefined;
  /** Says what is wrong with a new value. Nothing is saved while it returns a text. */
  validate?: ((value: DataTableValue, row: Row) => string | null | undefined) | undefined;
  /** What a downloaded file says for a row. The value of the column by default. */
  exportValue?: ((row: Row) => DataTableValue) | undefined;
  /** Whether a downloaded file has this column. @default true */
  exportable?: boolean | undefined;
  /** Whether the user can hide it, with `columnMenu` or `headerMenu`. The column that names the row stays. @default true */
  hideable?: boolean | undefined;
  /** Whether its width can be changed, with `resizableColumns`. @default true */
  resizable?: boolean | undefined;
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
  /** A total under the column. A function gets every row that fits the filters, not only the page. */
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
  | "search"
  | "selection"
  | "container"
  | "table"
  | "head"
  | "row"
  | "cell"
  | "column-group"
  | "group"
  | "below"
  | "detail"
  | "empty"
  | "filters"
  | "more"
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
  /**
   * Sorts by several columns. A press on a heading with Shift held adds it to the sort.
   *
   * @default false
   */
  multiSort?: boolean | undefined;
  /** Every column of the sort, the first one first, when controlled. In place of `sort`. */
  sorts?: readonly DataTableSort[] | undefined;
  /** The sort to start with, when uncontrolled. In place of `defaultSort`. */
  defaultSorts?: readonly DataTableSort[] | undefined;
  /** Called with every column of the sort. */
  onSortsChange?: ((sorts: DataTableSort[]) => void) | undefined;
  /** `server` leaves the order of `rows` alone, because you fetch them sorted. @default "client" */
  sortMode?: "client" | "server" | undefined;

  /** The filters that are set, when controlled, by column. */
  filters?: DataTableFilters | undefined;
  /** The filters at first, when they are not controlled. */
  defaultFilters?: DataTableFilters | undefined;
  /** Called with all filters when one changes. The table goes back to its first page. */
  onFiltersChange?: ((filters: DataTableFilters) => void) | undefined;
  /** Adds a search field above the table, which looks in every column. @default false */
  searchable?: boolean | undefined;
  /** The text to search for, when controlled. */
  search?: string | undefined;
  /** The text to search for at first, when uncontrolled. */
  defaultSearch?: string | undefined;
  /** Called with the text of the search field. */
  onSearchChange?: ((search: string) => void) | undefined;
  /**
   * `server` leaves `rows` alone, because you fetch them filtered and searched.
   *
   * @default "client"
   */
  filterMode?: "client" | "server" | undefined;
  /** Shows the filters that are set above the table, each with a button to remove it. @default true */
  showFilters?: boolean | undefined;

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
  /** Rows on the server. Set it when `rows` holds one page, or the first part, of a longer list. */
  rowCount?: number | undefined;
  /** Passed on to the `Pagination` under the table. */
  paginationProps?: Partial<PaginationProps> | undefined;

  /**
   * Fetches more rows, for a table without pages. Leave it out when there are no more. With `rowCount` it
   * is known when the last row is there.
   */
  onLoadMore?: (() => void) | undefined;
  /** More rows are on their way. @default false */
  loadingMore?: boolean | undefined;
  /** `scroll` also asks for more as the end of the table comes into view. @default "button" */
  loadMore?: "button" | "scroll" | undefined;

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
  /** Actions of a row, in a menu at its end that stays in view. Return an empty list for a row without any. */
  rowActions?: ((row: Row) => readonly MenuEntry[]) | undefined;

  /** Ids of the columns whose equal values make groups, when controlled. The second groups inside the first. */
  groupBy?: readonly string[] | undefined;
  /** Ids of the columns to group by at first, when uncontrolled. */
  defaultGroupBy?: readonly string[] | undefined;
  /** Called with the ids of the columns that group the rows. */
  onGroupByChange?: ((ids: string[]) => void) | undefined;
  /** Whether groups start open. With pages, a page counts the outermost groups. @default true */
  defaultGroupsOpen?: boolean | undefined;
  /** The rows inside a row, for a tree. */
  getSubRows?: ((row: Row) => readonly Row[] | undefined) | undefined;
  /** Ids of the rows whose inner rows are shown, when controlled. */
  openRows?: readonly string[] | undefined;
  /** Ids of the rows that start open, when uncontrolled, or `"all"`. */
  defaultOpenRows?: readonly string[] | "all" | undefined;
  /** Called with the ids of the rows whose inner rows are shown. */
  onOpenRowsChange?: ((ids: string[]) => void) | undefined;

  /**
   * Saves the new value of a cell in a column with `editable`. Change your data, and the cell shows it. While
   * a returned promise runs the cell is busy, and when it is rejected the message of its error is shown.
   */
  onCellEdit?: ((edit: DataTableCellEdit<Row>) => void | Promise<unknown>) | undefined;
  /**
   * Moves from cell to cell with the arrow keys, as in a spreadsheet. On by itself when cells can be edited.
   *
   * @default false
   */
  cellNavigation?: boolean | undefined;
  /**
   * Draws only the rows in view, for thousands of them. Set `maxHeight` with it.
   *
   * @default false
   */
  virtualized?: boolean | undefined;

  /** Extra props for a row, such as a `className` or a `data-*` attribute. */
  getRowProps?:
    | ((
        row: Row,
        index: number
      ) => HTMLAttributes<HTMLTableRowElement> & Record<`data-${string}`, string | undefined>)
    | undefined;

  /**
   * What happens when the table is narrow. `hide` leaves out the columns with `hideBelow`, `below` shows
   * their values under the row, each with its heading, and `cards` makes a card of every row, with all of
   * its columns, on the width of a phone.
   *
   * @default "hide"
   */
  narrowColumns?: "hide" | "below" | "cards" | undefined;
  /**
   * Adds a handle to each row, to drag it or to move it with the arrow keys. Called with the ids of all
   * `rows` in their new order. The handles rest while the table is sorted or filtered, because a row has no
   * place of its own then.
   */
  onRowsReorder?: ((ids: string[]) => void) | undefined;
  /**
   * Adds a handle to each heading, to drag the column or to move it with the arrow keys. Called with the ids
   * of all `columns` in their new order.
   */
  onColumnsReorder?: ((ids: string[]) => void) | undefined;
  /** Ids of columns to leave out, when controlled. */
  hiddenColumns?: readonly string[] | undefined;
  /** Ids of columns to leave out at first, when they are not controlled. */
  defaultHiddenColumns?: readonly string[] | undefined;
  /** Called with the ids of the columns that are left out. */
  onHiddenColumnsChange?: ((ids: string[]) => void) | undefined;
  /** Headings over several columns. */
  columnGroups?: readonly DataTableColumnGroup[] | undefined;
  /** Columns that stay in view while the others scroll sideways, when controlled. */
  pinnedColumns?: DataTablePinnedColumns | undefined;
  /** Columns that stay in view at first, when uncontrolled. */
  defaultPinnedColumns?: DataTablePinnedColumns | undefined;
  /** Called with the columns that stay in view. */
  onPinnedColumnsChange?: ((pinned: DataTablePinnedColumns) => void) | undefined;
  /** Adds a menu to every heading, to sort, pin, group by and hide its column. @default false */
  headerMenu?: boolean | undefined;
  /** Adds a menu above the table, to show and hide columns. @default false */
  columnMenu?: boolean | undefined;
  /**
   * Lets the user set the width of each column, by dragging the edge of its heading or with the arrow keys.
   * A double click makes it as wide as its content.
   *
   * @default false
   */
  resizableColumns?: boolean | undefined;
  /** Widths of the columns in pixels, by `id`, when controlled. */
  columnWidths?: Readonly<Record<string, number>> | undefined;
  /** Widths of the columns at first, when they are not controlled. */
  defaultColumnWidths?: Readonly<Record<string, number>> | undefined;
  /** Called with the width of every column on show, once one was changed. */
  onColumnWidthsChange?: ((widths: Record<string, number>) => void) | undefined;
  /** Height of the rows. @default "md" */
  size?: "sm" | "md" | undefined;
  /** Height of the rows at first, when uncontrolled. */
  defaultSize?: "sm" | "md" | undefined;
  /** Called with the new height of the rows. */
  onSizeChange?: ((size: "sm" | "md") => void) | undefined;
  /** Lets the user pick the height of the rows. @default false */
  sizeMenu?: boolean | undefined;
  /**
   * Adds a button that downloads the rows as a CSV file with this name. It has every row that fits the
   * filters, in the order of the sort, and the columns on show.
   */
  exportFileName?: string | undefined;
  /**
   * Everything the user can set, when controlled: sort, filters, search, hidden and pinned columns, widths,
   * groups, row height and page size. A prop of its own, such as `filters`, goes before it.
   */
  view?: DataTableView | undefined;
  /** Called with the whole view when any of it changes. Save it, and pass it back as `view`. */
  onViewChange?: ((view: DataTableView) => void) | undefined;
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
