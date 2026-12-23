/** The line over a group of rows: its name, how many there are, and what they add up to. */

import type { CSSProperties, ReactElement, ReactNode } from "react";
import { cx, glyph } from "../../internal";
import { TableCell, TableRow, type TableCellProps } from "../table";

export interface GroupCell {
  key: string;
  props: TableCellProps;
  content: ReactNode;
}

export function GroupRow({
  line,
  rowIndex,
  content,
  count,
  depth,
  isOpen,
  onToggle,
  before,
  span,
  labelProps,
  cells,
  className,
}: {
  line: number;
  rowIndex: number | undefined;
  content: ReactNode;
  count: string;
  depth: number;
  isOpen: boolean;
  onToggle: () => void;
  /** Cells over the checkboxes and handles. */
  before: ReactNode;
  /** How many columns the name goes over. */
  span: number;
  labelProps: TableCellProps;
  cells: readonly GroupCell[];
  className: string | undefined;
}): ReactElement {
  return (
    <TableRow
      className={cx("uir-data-table__group", className)}
      data-uir-line={line}
      data-open={isOpen ? "" : undefined}
      aria-rowindex={rowIndex}
    >
      {before}
      <TableCell {...labelProps} as="th" scope="rowgroup" colSpan={span}>
        <button
          type="button"
          aria-expanded={isOpen}
          className="uir-data-table__group-button"
          style={{ "--_depth": depth } as CSSProperties}
          onClick={onToggle}
        >
          {glyph("chevron-end", "uir-data-table__chevron")}
          <span>{content}</span>
          <span className="uir-data-table__group-count">{count}</span>
        </button>
      </TableCell>
      {cells.map((cell) => (
        <TableCell key={cell.key} {...cell.props}>
          {cell.content}
        </TableCell>
      ))}
    </TableRow>
  );
}
