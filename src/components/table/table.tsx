/**
 * Table and its parts: native table markup with the library's look.
 *
 * Every part renders the matching native element, so the table keeps the semantics a screen
 * reader expects. The section a cell sits in decides whether it is a `<th>` by default.
 */

import { createContext, forwardRef, useContext } from "react";
import { cx, useDefaultProps } from "../../internal";
import type {
  TableCellAlign,
  TableCellProps,
  TableContainerProps,
  TableProps,
  TableRowProps,
  TableSectionProps,
  TableSortLabelProps,
} from "./table.types";

type Section = "head" | "body" | "foot";

const SectionContext = createContext<Section>("body");

function logicalAlign(align: TableCellAlign | undefined): "start" | "center" | "end" | undefined {
  if (align === "left") return "start";
  if (align === "right") return "end";
  return align;
}

/**
 * The scrolling box around a `Table`.
 *
 * **Use when** a table may be wider than the screen, or should scroll inside a `maxHeight`.
 *
 * **Note:** Give it a `label`, because a scrolling area can be focused with the keyboard and
 * needs a name.
 *
 * @example
 * ```tsx
 * import { Table, TableBody, TableCell, TableContainer, TableRow } from "uireload/components/table";
 *
 * <TableContainer label="Orders" maxHeight={320}>
 *   <Table stickyHeader>
 *     <TableBody>
 *       <TableRow>
 *         <TableCell>Order 1042</TableCell>
 *       </TableRow>
 *     </TableBody>
 *   </Table>
 * </TableContainer>;
 * ```
 */
export const TableContainer = forwardRef<HTMLDivElement, TableContainerProps>(
  function TableContainer({ maxHeight, label, className, style, ...rest }, ref) {
    const scrolls = maxHeight !== undefined;
    return (
      <div
        {...rest}
        ref={ref}
        className={cx("uir-table-container", className)}
        style={
          scrolls
            ? {
                ...style,
                maxBlockSize: typeof maxHeight === "number" ? `${maxHeight}px` : maxHeight,
              }
            : style
        }
        /*
         * A scrolling region must be reachable by keyboard, so it is a named tab stop. Only when
         * it is told it scrolls, so an ordinary table adds no stop.
         */
        tabIndex={scrolls ? 0 : rest.tabIndex}
        /* A name needs a role to belong to, so a labelled box is a region whether or not it scrolls. */
        role={label !== undefined ? "region" : rest.role}
        aria-label={label ?? rest["aria-label"]}
        data-scroll={scrolls ? "" : undefined}
      />
    );
  }
);

/**
 * A native table with the library's look.
 *
 * **Use when** people compare rows and columns of data.
 *
 * **Use instead:** `DataTable` for sorting, selection and pages, `List` for one column,
 * `Grid` for page layout.
 *
 * **Note:** Build it from `TableHead`, `TableBody`, `TableRow` and `TableCell`. It does not sort
 * or page data itself. Wrap it in `TableContainer` so it scrolls on small screens.
 *
 * @example
 * ```tsx
 * import {
 *   Table,
 *   TableBody,
 *   TableCell,
 *   TableContainer,
 *   TableHead,
 *   TableRow,
 * } from "uireload/components/table";
 *
 * const rows = [
 *   { id: "1", name: "Hosting", cost: "₹1,200" },
 *   { id: "2", name: "Email", cost: "₹400" },
 * ];
 *
 * <TableContainer label="Costs">
 *   <Table hover>
 *     <TableHead>
 *       <TableRow>
 *         <TableCell>Service</TableCell>
 *         <TableCell align="end">Cost</TableCell>
 *       </TableRow>
 *     </TableHead>
 *     <TableBody>
 *       {rows.map((row) => (
 *         <TableRow key={row.id}>
 *           <TableCell>{row.name}</TableCell>
 *           <TableCell align="end">{row.cost}</TableCell>
 *         </TableRow>
 *       ))}
 *     </TableBody>
 *   </Table>
 * </TableContainer>;
 * ```
 */
export const Table = forwardRef<HTMLTableElement, TableProps>(function Table(inProps, ref) {
  const {
    size = "md",
    stickyHeader = false,
    striped = false,
    hover = false,
    bordered = false,
    className,
    ...rest
  } = useDefaultProps("Table", inProps);
  return (
    <table
      {...rest}
      ref={ref}
      className={cx("uir-table", className)}
      data-size={size}
      data-sticky-header={stickyHeader ? "" : undefined}
      data-striped={striped ? "" : undefined}
      data-hover={hover ? "" : undefined}
      data-bordered={bordered ? "" : undefined}
    />
  );
});

/**
 * The header rows of a `Table`. Renders `<thead>`.
 *
 * **Use when** naming the columns. Put it around the header row; each `TableCell` in it becomes
 * a `<th>`.
 *
 * @example
 * ```tsx
 * import { Table, TableCell, TableHead, TableRow } from "uireload/components/table";
 *
 * <Table>
 *   <TableHead>
 *     <TableRow>
 *       <TableCell>Name</TableCell>
 *     </TableRow>
 *   </TableHead>
 * </Table>;
 * ```
 */
export const TableHead = forwardRef<HTMLTableSectionElement, TableSectionProps>(function TableHead(
  { className, ...rest },
  ref
) {
  return (
    <SectionContext.Provider value="head">
      <thead {...rest} ref={ref} className={cx("uir-table__head", className)} />
    </SectionContext.Provider>
  );
});

/**
 * The data rows of a `Table`. Renders `<tbody>`.
 *
 * **Use when** adding the rows of data, after `TableHead`.
 *
 * @example
 * ```tsx
 * import { Table, TableBody, TableCell, TableRow } from "uireload/components/table";
 *
 * <Table>
 *   <TableBody>
 *     <TableRow>
 *       <TableCell>Ada</TableCell>
 *     </TableRow>
 *   </TableBody>
 * </Table>;
 * ```
 */
export const TableBody = forwardRef<HTMLTableSectionElement, TableSectionProps>(function TableBody(
  { className, ...rest },
  ref
) {
  return (
    <SectionContext.Provider value="body">
      <tbody {...rest} ref={ref} className={cx("uir-table__body", className)} />
    </SectionContext.Provider>
  );
});

/**
 * The footer rows of a `Table`. Renders `<tfoot>`.
 *
 * **Use when** showing totals under the data.
 *
 * @example
 * ```tsx
 * import { Table, TableCell, TableFoot, TableRow } from "uireload/components/table";
 *
 * <Table>
 *   <TableFoot>
 *     <TableRow>
 *       <TableCell>Total</TableCell>
 *       <TableCell align="end">₹1,600</TableCell>
 *     </TableRow>
 *   </TableFoot>
 * </Table>;
 * ```
 */
export const TableFoot = forwardRef<HTMLTableSectionElement, TableSectionProps>(function TableFoot(
  { className, ...rest },
  ref
) {
  return (
    <SectionContext.Provider value="foot">
      <tfoot {...rest} ref={ref} className={cx("uir-table__foot", className)} />
    </SectionContext.Provider>
  );
});

/**
 * One row of a `Table`. Renders `<tr>`.
 *
 * **Use when** adding a row to `TableHead`, `TableBody` or `TableFoot`. Put `TableCell`s inside
 * it.
 *
 * @example
 * ```tsx
 * import { Table, TableBody, TableCell, TableRow } from "uireload/components/table";
 *
 * <Table>
 *   <TableBody>
 *     <TableRow selected>
 *       <TableCell>Selected order</TableCell>
 *     </TableRow>
 *   </TableBody>
 * </Table>;
 * ```
 */
export const TableRow = forwardRef<HTMLTableRowElement, TableRowProps>(function TableRow(
  { selected = false, className, ...rest },
  ref
) {
  return (
    <tr
      {...rest}
      ref={ref}
      className={cx("uir-table__row", className)}
      aria-selected={selected ? true : rest["aria-selected"]}
      data-selected={selected ? "" : undefined}
    />
  );
});

/**
 * One cell of a `Table`: a `<th>` inside `TableHead`, a `<td>` elsewhere.
 *
 * **Use when** adding a cell to a `TableRow`. Set `align="end"` for numbers.
 *
 * **Note:** For a row's own header, use `as="th"` with `scope="row"`.
 *
 * @example
 * ```tsx
 * import { Table, TableBody, TableCell, TableRow } from "uireload/components/table";
 *
 * <Table>
 *   <TableBody>
 *     <TableRow>
 *       <TableCell as="th" scope="row">
 *         Hosting
 *       </TableCell>
 *       <TableCell align="end">₹1,200</TableCell>
 *     </TableRow>
 *   </TableBody>
 * </Table>;
 * ```
 */
export const TableCell = forwardRef<HTMLTableCellElement, TableCellProps>(function TableCell(
  { align, as, padding = "normal", sortDirection, noWrap = false, numeric, className, ...rest },
  ref
) {
  const section = useContext(SectionContext);
  const Element = as ?? (section === "head" ? "th" : "td");
  const logical = logicalAlign(align);
  const isNumeric = numeric ?? logical === "end";
  return (
    <Element
      {...rest}
      ref={ref}
      className={cx("uir-table__cell", className)}
      scope={rest.scope ?? (Element === "th" && section === "head" ? "col" : undefined)}
      aria-sort={
        sortDirection === "asc"
          ? "ascending"
          : sortDirection === "desc"
            ? "descending"
            : rest["aria-sort"]
      }
      data-align={logical}
      data-padding={padding === "normal" ? undefined : padding}
      data-numeric={isNumeric ? "" : undefined}
      data-no-wrap={noWrap ? "" : undefined}
      data-section={section}
    />
  );
});

/**
 * The button inside a header cell that sorts its column.
 *
 * **Use when** the user can sort the table by that column.
 *
 * **Note:** Set the same direction on the cell's `sortDirection`, so screen readers hear it. You
 * sort the data yourself.
 *
 * @example
 * ```tsx
 * import { useState } from "react";
 * import {
 *   Table,
 *   TableCell,
 *   TableHead,
 *   TableRow,
 *   TableSortLabel,
 * } from "uireload/components/table";
 *
 * function SortableHeader() {
 *   const [direction, setDirection] = useState<"asc" | "desc">("asc");
 *   return (
 *     <Table>
 *       <TableHead>
 *         <TableRow>
 *           <TableCell sortDirection={direction}>
 *             <TableSortLabel
 *               active
 *               direction={direction}
 *               onClick={() => setDirection(direction === "asc" ? "desc" : "asc")}
 *             >
 *               Name
 *             </TableSortLabel>
 *           </TableCell>
 *         </TableRow>
 *       </TableHead>
 *     </Table>
 *   );
 * }
 * ```
 */
export const TableSortLabel = forwardRef<HTMLButtonElement, TableSortLabelProps>(
  function TableSortLabel(
    { active = false, direction = "asc", disabled = false, className, children, ...rest },
    ref
  ) {
    return (
      <button
        {...rest}
        ref={ref}
        type="button"
        disabled={disabled}
        className={cx("uir-table__sort", className)}
        data-active={active ? "" : undefined}
        data-direction={direction}
      >
        {children}
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          focusable="false"
          className="uir-table__sort-icon"
        >
          <path d="M12 18.5v-13M6.5 11 12 5.5l5.5 5.5" />
        </svg>
      </button>
    );
  }
);
