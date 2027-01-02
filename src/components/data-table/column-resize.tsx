/** The edge of a heading that sets the width of its column. */

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactElement,
} from "react";
import { isFocusable, windowOf } from "../../internal/dom";
import { holdPointer, readDirection, type Translate, hasModifier } from "../../internal";

/** Narrowest a column gets when it does not say so itself, in pixels. */
const NARROWEST = 64;
const STEP = 10;
const BIG_STEP = 50;

const headingsOf = (cell: HTMLElement): HTMLElement[] =>
  [...(cell.parentElement?.children ?? [])].filter(
    (other): other is HTMLElement => isFocusable(other) && other.dataset["uirValue"] !== undefined
  );

/** The width of every column on show. All of them are held, or the others would move as one is changed. */
function widthsOf(cell: HTMLElement): Record<string, number> {
  const widths: Record<string, number> = {};
  for (const heading of headingsOf(cell)) {
    const width = Math.round(heading.getBoundingClientRect().width);
    /* A column that is left out on a narrow screen has none. */
    if (width > 0) widths[heading.dataset["uirValue"] ?? ""] = width;
  }
  return widths;
}

/** As wide as the longest thing in the column. */
function fitOf(cell: HTMLTableCellElement, narrowest: number): number {
  const table = cell.closest("table");
  if (table === null) return narrowest;
  const before = cell.style.inlineSize;
  const layout = table.style.tableLayout;
  /* What does not fit is cut off and still counted, so the column is made too narrow for a moment. */
  table.style.tableLayout = "fixed";
  cell.style.inlineSize = "1px";
  let width = narrowest;
  for (const row of table.rows) {
    const other = row.cells[cell.cellIndex];
    if (
      other !== undefined &&
      other.colSpan === 1 &&
      row.cells.length === cell.parentElement?.children.length
    ) {
      width = Math.max(width, other.scrollWidth + 1);
    }
  }
  cell.style.inlineSize = before;
  table.style.tableLayout = layout;
  return width;
}

export function ResizeHandle({
  id,
  name,
  width,
  minWidth,
  onResize,
  t,
}: {
  id: string;
  name: string;
  width: number | undefined;
  minWidth: number | string | undefined;
  onResize: (widths: Record<string, number>) => void;
  t: Translate;
}): ReactElement {
  const narrowest = typeof minWidth === "number" ? minWidth : NARROWEST;
  const cellOf = (node: HTMLElement): HTMLTableCellElement | null => node.closest("th, td");

  const onPointerDown = (event: PointerEvent<HTMLSpanElement>): void => {
    const cell = cellOf(event.currentTarget);
    if (event.button !== 0 || cell === null) return;
    event.preventDefault();
    const handle = event.currentTarget;
    handle.focus({ preventScroll: true });
    holdPointer(handle, event.pointerId);
    const from = event.clientX;
    const turn = readDirection(cell) === "rtl" ? -1 : 1;
    const table = cell.closest("table");
    const start = widthsOf(cell);
    const first = start[id] ?? narrowest;
    let next = first;
    handle.dataset["active"] = "";

    /* On the element and not through a render, which would draw every row again for each pixel. */
    const draw = (): void => {
      const sum = Object.entries(start).reduce(
        (total, [other, size]) => total + (other === id ? next : size),
        0
      );
      cell.style.inlineSize = `${next}px`;
      if (table !== null) table.style.minInlineSize = `${sum}px`;
    };
    const view = windowOf(handle);
    const move = (moved: globalThis.PointerEvent): void => {
      next = Math.max(narrowest, Math.round(first + (moved.clientX - from) * turn));
      draw();
    };
    const end = (): void => {
      delete handle.dataset["active"];
      view.removeEventListener("pointermove", move);
      view.removeEventListener("pointerup", end);
      view.removeEventListener("pointercancel", end);
      if (next !== first) onResize({ ...start, [id]: next });
    };
    view.addEventListener("pointermove", move);
    view.addEventListener("pointerup", end);
    view.addEventListener("pointercancel", end);
  };

  const fit = (node: HTMLElement): void => {
    const cell = cellOf(node);
    if (cell !== null) onResize({ ...widthsOf(cell), [id]: fitOf(cell, narrowest) });
  };
  const onKeyDown = (event: KeyboardEvent<HTMLSpanElement>): void => {
    if (hasModifier(event)) return;
    const cell = cellOf(event.currentTarget);
    if (cell === null) return;
    const step = event.shiftKey ? BIG_STEP : STEP;
    const turn = readDirection(cell) === "rtl" ? -1 : 1;
    const by =
      event.key === "ArrowRight" ? step * turn : event.key === "ArrowLeft" ? -step * turn : 0;
    if (by !== 0) {
      const widths = widthsOf(cell);
      const held = width ?? widths[id] ?? narrowest;
      onResize({ ...widths, [id]: Math.max(narrowest, held + by) });
    } else if (event.key === "Enter") fit(event.currentTarget);
    else return;
    event.preventDefault();
    /* The arrow keys move the column too, on the heading's other handle. */
    event.stopPropagation();
  };

  /* A handle has to say how wide its column is, also before anybody pulled one. */
  const ref = useRef<HTMLSpanElement | null>(null);
  const [measured, setMeasured] = useState(narrowest);
  useEffect(() => {
    const cell = ref.current === null ? null : cellOf(ref.current);
    if (width === undefined && cell !== null)
      setMeasured(Math.max(narrowest, Math.round(cell.getBoundingClientRect().width)));
  }, [narrowest, width]);

  return (
    <span
      ref={ref}
      role="separator"
      aria-orientation="vertical"
      aria-label={t("dataTable.resize", { column: name })}
      aria-valuenow={width ?? measured}
      aria-valuemin={narrowest}
      tabIndex={0}
      className="uir-data-table__resize"
      onPointerDown={onPointerDown}
      onDoubleClick={(event) => fit(event.currentTarget)}
      onClick={(event) => event.stopPropagation()}
      onKeyDown={onKeyDown}
    />
  );
}
