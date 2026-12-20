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
        role={scrolls && label !== undefined ? "region" : rest.role}
        aria-label={label ?? rest["aria-label"]}
        data-scroll={scrolls ? "" : undefined}
      />
    );
  }
);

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
 * A sortable column header's button. Put it inside a header `TableCell` that has
 * `sortDirection`, so `aria-sort` and the visible arrow agree.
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
