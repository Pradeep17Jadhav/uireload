/** Moving from cell to cell with the arrow keys, as the grid pattern of ARIA describes it. */

import {
  useCallback,
  useEffect,
  useRef,
  type FocusEvent,
  type KeyboardEvent,
  type RefObject,
} from "react";
import { isElement, selectionOf } from "../../internal/dom";
import { getTabbableElements, readDirection } from "../../internal";

type Cell = HTMLTableCellElement;

const PAGE = 10;

const isShown = (cell: Cell): boolean => getComputedStyle(cell).display !== "none";

/** The cell that an event came from. */
const cellOf = (target: EventTarget, table: HTMLTableElement | null): Cell | null => {
  const cell = isElement(target) ? target.closest<Cell>("th, td") : null;
  return cell !== null && cell.closest("table") === table ? cell : null;
};

const rowOf = (cell: Cell): HTMLTableRowElement => cell.parentElement as HTMLTableRowElement;
const lineOf = (row: HTMLTableRowElement | undefined): number | null =>
  row?.dataset["uirLine"] === undefined ? null : Number(row.dataset["uirLine"]);

/** The cell of a row that stands under or over a column. A wide cell stands under several. */
function cellAt(row: HTMLTableRowElement, column: number): Cell | undefined {
  let at = 0;
  for (const cell of row.cells) {
    at += cell.colSpan;
    if (column < at) return cell;
  }
  return row.cells[row.cells.length - 1];
}
function columnOf(cell: Cell): number {
  let at = 0;
  for (const other of rowOf(cell).cells) {
    if (other === cell) break;
    at += other.colSpan;
  }
  return at;
}

export function useCellNavigation({
  enabled,
  table,
  lineCount,
  keep,
  reveal,
  onEdit,
  onToggle,
}: {
  enabled: boolean;
  table: RefObject<HTMLTableElement | null>;
  lineCount: number;
  keep: (index: number | null) => void;
  reveal: (index: number) => void;
  /** Starts to edit a cell. `seed` is the character that was typed. Whether the cell can be edited. */
  onEdit: (cell: Cell, seed?: string) => boolean;
  /** Space on a cell. Whether it did something. */
  onToggle: (cell: Cell) => boolean;
}): {
  onKeyDown: (event: KeyboardEvent) => void;
  onFocus: (event: FocusEvent) => void;
  onBlur: (event: FocusEvent) => void;
  /** Moves the focus from a cell by rows. */
  down: (cell: Cell, by: number) => void;
  /** Moves the focus to the next or the previous cell that fits, also in another row. */
  next: (cell: Cell, by: 1 | -1, fits: (cell: Cell) => boolean) => void;
} {
  /* The one cell in the tab order. It is marked by hand, or each arrow key would draw the table again. */
  const active = useRef<Cell | null>(null);
  /* A cell that is not drawn yet, to go to as soon as it is. */
  const wanted = useRef<{ line: number; column: number } | null>(null);

  const activate = useCallback((cell: Cell): void => {
    if (active.current !== cell && active.current !== null) active.current.tabIndex = -1;
    active.current = cell;
    cell.tabIndex = 0;
  }, []);
  const focus = (cell: Cell | undefined): void => {
    if (cell === undefined) return;
    activate(cell);
    cell.focus({ preventScroll: true });
    cell.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  };

  useEffect(() => {
    const node = table.current;
    if (!enabled || node === null) return;
    const { current } = wanted;
    if (current !== null) {
      const row = node.querySelector<HTMLTableRowElement>(`tr[data-uir-line="${current.line}"]`);
      if (row !== null) {
        wanted.current = null;
        focus(cellAt(row, current.column));
        return;
      }
    }
    if (active.current?.isConnected === true) return;
    const first = [...node.rows].flatMap((row) => [...row.cells]).find((cell) => cell.tabIndex < 0);
    if (first !== undefined) activate(first);
  });

  const rows = (): HTMLTableRowElement[] =>
    [...(table.current?.rows ?? [])].filter(
      (row) =>
        row.getAttribute("aria-hidden") !== "true" && getComputedStyle(row).display !== "none"
    );

  const toLine = (line: number, column: number): void => {
    const node = table.current?.querySelector<HTMLTableRowElement>(`tr[data-uir-line="${line}"]`);
    if (node != null) focus(cellAt(node, column));
    else {
      wanted.current = { line, column };
      reveal(line);
    }
  };
  const down = (cell: Cell, by: number): void => {
    const all = rows();
    const at = all.indexOf(rowOf(cell));
    const row = all[Math.max(0, Math.min(all.length - 1, at + by))];
    const line = lineOf(all[at]);
    if (Math.abs(by) > 1 && line !== null) {
      toLine(Math.max(0, Math.min(lineCount - 1, line + by)), columnOf(cell));
    } else if (row !== undefined) focus(cellAt(row, columnOf(cell)));
  };
  const next = (cell: Cell, by: 1 | -1, fits: (cell: Cell) => boolean): void => {
    const cells = rows().flatMap((row) => [...row.cells].filter(isShown));
    for (let at = cells.indexOf(cell) + by; at >= 0 && at < cells.length; at += by) {
      const other = cells[at];
      if (other !== undefined && fits(other)) {
        focus(other);
        return;
      }
    }
    focus(cell);
  };

  const onKeyDown = (event: KeyboardEvent): void => {
    const cell = cellOf(event.target, table.current);
    if (!enabled || cell === null || event.defaultPrevented) return;
    if (event.target !== cell) {
      /* Out of a control and back to its cell. */
      if (event.key === "Escape") {
        focus(cell);
        event.preventDefault();
      }
      return;
    }
    const isAll = event.ctrlKey || event.metaKey;
    const inRow = [...rowOf(cell).cells].filter(isShown);
    const at = inRow.indexOf(cell);
    const turn = readDirection(cell) === "rtl" ? -1 : 1;
    switch (event.key) {
      case "ArrowRight":
      case "ArrowLeft":
        focus(inRow[at + (event.key === "ArrowRight" ? turn : -turn)]);
        break;
      case "ArrowDown":
      case "ArrowUp":
        down(cell, event.key === "ArrowDown" ? 1 : -1);
        break;
      case "PageDown":
      case "PageUp":
        down(cell, event.key === "PageDown" ? PAGE : -PAGE);
        break;
      case "Home":
        if (isAll) focus(rows()[0]?.cells[0]);
        else focus(inRow[0]);
        break;
      case "End":
        if (isAll) toLine(lineCount - 1, Number.MAX_SAFE_INTEGER);
        else focus(inRow.at(-1));
        break;
      case "Enter":
      case "F2":
        if (!onEdit(cell)) getTabbableElements(cell)[0]?.focus();
        break;
      case " ":
        if (!onToggle(cell)) getTabbableElements(cell)[0]?.click();
        break;
      case "c":
        /* Text that is marked goes before the cell. */
        if (!isAll || String(selectionOf(cell) ?? "") !== "") return;
        void navigator.clipboard?.writeText(cell.innerText).catch(() => undefined);
        break;
      default:
        if (event.key.length !== 1 || isAll || event.altKey || !onEdit(cell, event.key)) return;
    }
    event.preventDefault();
  };

  return {
    onKeyDown,
    onFocus: (event) => {
      const cell = cellOf(event.target, table.current);
      if (!enabled || cell === null) return;
      activate(cell);
      keep(lineOf(rowOf(cell)));
    },
    onBlur: (event) => {
      if (enabled && !event.currentTarget.contains(event.relatedTarget)) keep(null);
    },
    down,
    next,
  };
}
