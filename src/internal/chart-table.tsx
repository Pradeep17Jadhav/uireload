/** The numbers of a chart as a table, for who cannot see the drawing, and for who would rather read. */

import { useRef, useState, type ReactElement } from "react";
import { cx } from "./classnames";
import type { ChartClasses } from "./chart-frame";
import type { ChartBaseProps } from "./chart-types";
import { useIsomorphicLayoutEffect } from "./use-media-query";
import { useSafeId } from "./field";

export interface ChartTableProps {
  /** Nothing is drawn without it. */
  show: ChartBaseProps["dataTable"];
  /** The name of the chart. */
  label: string;
  /** What is in each column. Left out when the rows say it all. */
  head?: readonly string[] | undefined;
  /** The first cell of each row is its heading. */
  rows: readonly (readonly string[])[];
  classNames: ChartClasses;
}

/** A heading, or an empty cell: a heading without words is announced as one that is missing. */
const heading = (text: string, scope: "col" | "row", key?: number): ReactElement =>
  text === "" ? (
    <td key={key} />
  ) : (
    <th key={key} scope={scope}>
      {text}
    </th>
  );

export function ChartTable({ show, ...rest }: ChartTableProps): ReactElement | null {
  return show === undefined || show === false ? null : <Numbers show={show} {...rest} />;
}

function Numbers({ show, label, head, rows, classNames }: ChartTableProps): ReactElement {
  const box = useRef<HTMLDivElement | null>(null);
  const captionId = useSafeId("uir-chart-table");
  const [scrolls, setScrolls] = useState(false);
  const isVisible = show === "visible";

  /* It is a stop for the keyboard only while there is something to scroll to. */
  useIsomorphicLayoutEffect(() => {
    const node = box.current;
    if (node === null || !isVisible || typeof ResizeObserver === "undefined") return undefined;
    const measure = (): void =>
      setScrolls(node.scrollWidth > node.clientWidth || node.scrollHeight > node.clientHeight);
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    /* The box can keep its size while the table in it does not: more rows, more columns or longer words. */
    if (node.firstElementChild !== null) observer.observe(node.firstElementChild);
    return () => observer.disconnect();
  }, [isVisible]);

  return (
    <div
      ref={box}
      className={isVisible ? cx("uir-chart__table", classNames?.["table"]) : "uir-visually-hidden"}
      {...(isVisible && scrolls
        ? { role: "region", "aria-labelledby": captionId, tabIndex: 0 }
        : undefined)}
    >
      <table>
        <caption id={captionId}>{label}</caption>
        {head === undefined ? null : (
          <thead>
            <tr>{head.map((text, index) => heading(text, "col", index))}</tr>
          </thead>
        )}
        <tbody>
          {rows.map(([name = "", ...cells], index) => (
            <tr key={index}>
              {heading(name, "row")}
              {cells.map((text, column) => (
                <td key={column}>{text}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
