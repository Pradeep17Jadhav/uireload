import type {
  HTMLAttributes,
  ReactNode,
  Ref,
  TableHTMLAttributes,
  TdHTMLAttributes,
  ThHTMLAttributes,
} from "react";

/**
 * Cell alignment. Logical (`start`/`end`) so it mirrors in RTL; `left` and `right` are accepted
 * for migration and mean `start` and `end`.
 */
export type TableCellAlign = "start" | "center" | "end" | "left" | "right";

export type TableSortDirection = "asc" | "desc";

export interface TableOwnProps {
  /** Row density. `lg` leaves room around short lists and pictures. @default "md" */
  size?: "sm" | "md" | "lg" | undefined;
  /** Keep the header row in view while the container scrolls. @default false */
  stickyHeader?: boolean | undefined;
  /** Shade alternate body rows. @default false */
  striped?: boolean | undefined;
  /** Highlight body rows under the pointer. @default false */
  hover?: boolean | undefined;
  /** Rules between columns as well as rows. @default false */
  bordered?: boolean | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLTableElement> | undefined;
}

export type TableProps = TableOwnProps &
  Omit<TableHTMLAttributes<HTMLTableElement>, keyof TableOwnProps>;

export interface TableContainerProps extends HTMLAttributes<HTMLDivElement> {
  /** Cap the height and scroll; pairs with `stickyHeader`. A number is pixels. */
  maxHeight?: number | string | undefined;
  /**
   * Accessible name for the scrolling region. A scrolling region is a tab stop so keyboard
   * users can scroll it, and a tab stop needs a name.
   */
  label?: string | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLDivElement> | undefined;
}

export type TableSectionProps = HTMLAttributes<HTMLTableSectionElement> & {
  /** Forwarded to the root element. */
  ref?: Ref<HTMLTableSectionElement> | undefined;
};

export interface TableRowProps extends HTMLAttributes<HTMLTableRowElement> {
  /** Marks the row as selected: `aria-selected` and the selected fill. */
  selected?: boolean | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLTableRowElement> | undefined;
}

export interface TableCellOwnProps {
  /** Text alignment. Use `end` for numbers. */
  align?: TableCellAlign | undefined;
  /**
   * Render a `<th>` or a `<td>`. Defaults to `th` inside `TableHead`, `td` elsewhere. A row
   * header in the body is `as="th"` with `scope="row"`.
   */
  as?: "td" | "th" | undefined;
  /** `none` removes the padding; `checkbox` is a narrow cell for a selection control. */
  padding?: "normal" | "none" | "checkbox" | undefined;
  /** On a header cell: the column's current sort, announced through `aria-sort`. */
  sortDirection?: TableSortDirection | false | undefined;
  /** Keep the cell's text on one line, with an ellipsis. */
  noWrap?: boolean | undefined;
  /** Tabular figures, for columns of numbers. Implied by `align="end"`. */
  numeric?: boolean | undefined;
  /** The content. */
  children?: ReactNode;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLTableCellElement> | undefined;
}

export type TableCellProps = TableCellOwnProps &
  Omit<
    TdHTMLAttributes<HTMLTableCellElement> & ThHTMLAttributes<HTMLTableCellElement>,
    keyof TableCellOwnProps
  >;

export interface TableSortLabelProps extends HTMLAttributes<HTMLButtonElement> {
  /** Whether this column is the sorted one. */
  active?: boolean | undefined;
  /** The sort direction to show when active. @default "asc" */
  direction?: TableSortDirection | undefined;
  /** Not actionable, and out of the tab order. */
  disabled?: boolean | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLButtonElement> | undefined;
}
