/**
 * What the charts share: the legend, the axes around the drawing, the tooltip and the way through the values
 * with the pointer and the keyboard.
 *
 * Marks are placed in percentages, so a server draws the same chart and nothing is drawn again when the width
 * changes. The size is measured only to choose how many labels fit and how wide a bar may be.
 */

import {
  useCallback,
  useMemo,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { cx } from "./classnames";
import { cssLength } from "./css-length";
import type { ChartColor, ChartLegendProps } from "./chart-types";
import { numberFormat } from "./intl";
import { hasModifier } from "./keys";
import { isRenderable } from "./renderable";
import { useControllableState } from "./use-controllable-state";
import { useIsomorphicLayoutEffect } from "./use-media-query";

export type ChartClasses = Partial<Record<string, string | undefined>> | undefined;

/** How many colours there are before the rest is grey. A colour that came back would be read as the same thing. */
const COLORS = 8;

export interface Ink {
  "data-tone"?: string | undefined;
  "data-slot"?: number | undefined;
  style?: CSSProperties | undefined;
}

/** The attributes that give a mark its colour. The stylesheet turns them into `--_ink`. */
export function inkOf({ tone, color }: ChartColor, index: number): Ink {
  if (color !== undefined) return { style: { ["--_ink" as string]: color } };
  return tone === undefined
    ? { "data-slot": index < COLORS ? index + 1 : 0 }
    : { "data-tone": tone };
}

/** Writes numbers: in full, or short beside an axis with large ones. */
export function numberWriter(
  locale: string | undefined,
  largest: number
): (value: number, place: "axis" | "value") => string {
  const full = numberFormat(locale, { maximumFractionDigits: 2 });
  const short =
    largest >= 10_000
      ? numberFormat(locale, { notation: "compact", maximumFractionDigits: 1 })
      : numberFormat(locale, { maximumSignificantDigits: 6 });
  return (value, place) => (place === "axis" ? short : full).format(value);
}

export interface PlotSize {
  width: number;
  height: number;
}

/** What a chart is taken to be until it is measured, and on a server. */
const ASSUMED: PlotSize = { width: 600, height: 240 };

/** The size of the drawing, in pixels. */
export function usePlotSize(plot: RefObject<HTMLElement | null>): PlotSize {
  const [size, setSize] = useState(ASSUMED);
  useIsomorphicLayoutEffect(() => {
    const node = plot.current;
    if (node === null || typeof ResizeObserver === "undefined") return undefined;
    const measure = (): void => {
      const { clientWidth: width, clientHeight: height } = node;
      if (width === 0 || height === 0) return;
      setSize((old) => (old.width === width && old.height === height ? old : { width, height }));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [plot]);
  return size;
}

/** About how wide a text is on an axis, in pixels, with room beside it. */
export const textRoom = (texts: readonly string[]): number =>
  texts.reduce((most, text) => Math.max(most, text.length), 0) * 7 + 14;

/* ---- Legend ------------------------------------------------------------- */

export interface LegendEntry {
  key: string;
  label: string;
  ink: Ink;
  shape: "line" | "box" | "dot";
}

/** Which series are hidden, and the way to switch one. */
export function useHiddenSeries({
  hiddenSeries,
  defaultHiddenSeries,
  onHiddenSeriesChange,
}: ChartLegendProps): [ReadonlySet<string>, (key: string) => void] {
  const [hidden, setHidden] = useControllableState<readonly string[]>({
    value: hiddenSeries,
    defaultValue: defaultHiddenSeries ?? [],
    onChange: (next) => onHiddenSeriesChange?.([...next]),
  });
  const set = useMemo(() => new Set(hidden), [hidden]);
  const toggle = (key: string): void =>
    setHidden(set.has(key) ? hidden.filter((other) => other !== key) : [...hidden, key]);
  return [set, toggle];
}

export function ChartLegend({
  entries,
  label,
  hidden,
  onToggle,
  classNames,
}: {
  entries: readonly LegendEntry[];
  label: string;
  hidden: ReadonlySet<string>;
  onToggle: (key: string) => void;
  classNames: ChartClasses;
}) {
  return (
    <ul className={cx("uir-chart__legend", classNames?.["legend"])} role="list" aria-label={label}>
      {entries.map((entry) => (
        <li key={entry.key}>
          <button
            type="button"
            aria-pressed={!hidden.has(entry.key)}
            className={cx("uir-chart__legend-item", classNames?.["legend-item"])}
            onClick={() => onToggle(entry.key)}
          >
            <span
              {...entry.ink}
              aria-hidden="true"
              className="uir-chart__mark"
              data-shape={entry.shape}
            />
            {entry.label}
          </button>
        </li>
      ))}
    </ul>
  );
}

/* ---- Axes --------------------------------------------------------------- */

export interface AxisLabel {
  /** From 0 to 100 along the axis: from the left, or from the top. */
  at: number;
  text: string;
}

function Axis({
  side,
  labels,
  slot,
  title,
  classNames,
}: {
  side: "left" | "right" | "bottom";
  labels: readonly AxisLabel[];
  /** The share of the axis that each label may fill, wrapping its words. On one line when left out. */
  slot?: number | undefined;
  title?: string | undefined;
  classNames: ChartClasses;
}) {
  const isBottom = side === "bottom";
  return (
    <>
      {title === undefined ? null : (
        <span className={cx("uir-chart__title", classNames?.["title"])} data-side={side}>
          {title}
        </span>
      )}
      <span
        className={cx("uir-chart__axis", classNames?.["axis"])}
        data-side={side}
        data-wrap={slot === undefined ? undefined : ""}
        aria-hidden="true"
      >
        {labels.map(({ at, text }, index) => (
          <span
            key={index}
            className="uir-chart__tick"
            data-edge={
              !isBottom || slot !== undefined
                ? undefined
                : at < 3
                  ? "start"
                  : at > 97
                    ? "end"
                    : undefined
            }
            title={isBottom || side === "right" ? undefined : text}
            style={
              isBottom
                ? {
                    insetInlineStart: `${at}%`,
                    maxInlineSize: slot === undefined ? undefined : `${slot}%`,
                  }
                : { insetBlockStart: `${at}%` }
            }
          >
            {text}
          </span>
        ))}
      </span>
    </>
  );
}

/* ---- Tooltip ------------------------------------------------------------ */

export interface TooltipRow {
  key: string;
  label: string;
  value: string;
  ink: Ink;
}

export interface TooltipContent {
  /** Where it points to, from 0 to 100. */
  x: number;
  /** Beside the pointed place at this height, instead of at the top. */
  y?: number | undefined;
  title?: string | undefined;
  rows: readonly TooltipRow[];
  detail?: ReactNode | undefined;
}

export function ChartTooltip({
  content: { x, y, title, rows, detail },
  narrow,
  classNames,
}: {
  content: TooltipContent;
  /** Where neither side has room, it is moved along inside the drawing instead. */
  narrow: boolean;
  classNames: ChartClasses;
}) {
  return (
    <span
      className={cx("uir-chart__tooltip", classNames?.["tooltip"])}
      aria-hidden="true"
      data-side={narrow ? undefined : x < 50 ? "right" : "left"}
      style={{
        insetInlineStart: `${x}%`,
        insetBlockStart: `${y ?? 0}%`,
        ["--_x" as string]: `${-x}%`,
        ["--_y" as string]: `${-(y ?? 0)}%`,
      }}
    >
      {title === undefined || title === "" ? null : (
        <span className="uir-chart__tooltip-title">{title}</span>
      )}
      {rows.map((row) => (
        <span key={row.key} className="uir-chart__tooltip-row">
          <span {...row.ink} className="uir-chart__mark" data-shape="line" />
          <span className="uir-chart__tooltip-label">{row.label}</span>
          <span className="uir-chart__tooltip-value">{row.value}</span>
        </span>
      ))}
      {isRenderable(detail) ? <span className="uir-chart__tooltip-detail">{detail}</span> : null}
    </span>
  );
}

/** The words of a tooltip, for a screen reader. */
const wordsOf = ({ title, rows, detail }: TooltipContent): ReactNode => (
  <>
    {[
      title,
      rows.map((row) => (row.label === "" ? row.value : `${row.label} ${row.value}`)).join(", "),
    ]
      .filter(Boolean)
      .join(": ")}
    {isRenderable(detail) ? <> {detail}</> : null}
  </>
);

/* ---- Way through the values --------------------------------------------- */

/** One of the places in a chart, chosen with the pointer or the keyboard. */
export function useActive(
  count: number,
  {
    nearest,
    back = "ArrowLeft",
    forth = "ArrowRight",
    first,
  }: {
    /** The place under the pointer, given in percentages of the drawing. */
    nearest: (x: number, y: number, box: DOMRect) => number | null;
    back?: string | undefined;
    forth?: string | undefined;
    /** Where the arrow keys begin. The last one by default. */
    first?: number | undefined;
  }
) {
  const [chosen, setAt] = useState<number | null>(null);
  /* The values may have become fewer since. */
  const at = chosen === null || chosen >= count ? null : chosen;
  const clear = useCallback(() => setAt(null), []);
  const pointed = (event: PointerEvent<HTMLElement>): void => {
    const box = event.currentTarget.getBoundingClientRect();
    if (box.width === 0 || box.height === 0) return;
    setAt(
      nearest(
        ((event.clientX - box.left) / box.width) * 100,
        ((event.clientY - box.top) / box.height) * 100,
        box
      )
    );
  };
  return {
    at,
    setAt,
    handlers: {
      onPointerMove: pointed,
      onPointerDown: pointed,
      /* A finger that is lifted leaves too, and what it pointed at should stay to be read. */
      onPointerLeave: (event: PointerEvent<HTMLElement>): void => {
        if (event.pointerType !== "touch") clear();
      },
      onBlur: clear,
      onKeyDown: (event: KeyboardEvent<HTMLElement>): void => {
        const go = (index: number): void => setAt(Math.min(count - 1, Math.max(0, index)));
        const start = first ?? count - 1;
        if (count === 0 || hasModifier(event)) return;
        if (event.key === back) go(at === null ? start : at - 1);
        else if (event.key === forth) go(at === null ? start : at + 1);
        else if (event.key === "Home") go(0);
        else if (event.key === "End") go(count - 1);
        else if (event.key === "Escape" && at !== null) setAt(null);
        else return;
        event.preventDefault();
      },
    },
  };
}

/* ---- Frame -------------------------------------------------------------- */

export interface ChartFrameProps {
  /** The accessible name, with a summary of the values. */
  name: string;
  /** The kind of thing it is, in the language of the reader. */
  role: string;
  height: number | string;
  plot: RefObject<HTMLDivElement | null>;
  size: PlotSize;
  left?: { labels: readonly AxisLabel[]; title?: string | undefined } | undefined;
  right?: { labels: readonly AxisLabel[]; title?: string | undefined } | undefined;
  bottom?:
    | { labels: readonly AxisLabel[]; slot?: number | undefined; title?: string | undefined }
    | undefined;
  tooltip: TooltipContent | null;
  /** Shown instead of the drawing. */
  empty: ReactNode | undefined;
  handlers: ReturnType<typeof useActive>["handlers"];
  classNames: ChartClasses;
  /** Words over the drawing. In the SVG they would be stretched with it. */
  overlay?: ReactNode | undefined;
  children: ReactNode;
}

/** The drawing, with its axes round it. */
export function ChartFrame({
  name,
  role,
  height,
  plot,
  size,
  left,
  right,
  bottom,
  tooltip,
  empty,
  handlers,
  classNames,
  overlay,
  children,
}: ChartFrameProps) {
  const isEmpty = empty !== undefined;
  return (
    <div className="uir-chart__body" style={{ blockSize: cssLength(height) }}>
      {left === undefined || isEmpty ? null : (
        <Axis side="left" labels={left.labels} title={left.title} classNames={classNames} />
      )}
      <div
        {...(isEmpty ? undefined : handlers)}
        ref={plot}
        role="group"
        aria-roledescription={role}
        aria-label={name}
        tabIndex={isEmpty ? undefined : 0}
        className={cx("uir-chart__plot", classNames?.["plot"])}
      >
        {isEmpty ? (
          <div className={cx("uir-chart__empty", classNames?.["empty"])}>{empty}</div>
        ) : (
          <>
            <svg
              className="uir-chart__svg"
              width="100%"
              height="100%"
              focusable="false"
              aria-hidden="true"
            >
              {children}
            </svg>
            {overlay}
            {tooltip === null ? null : (
              <ChartTooltip content={tooltip} narrow={size.width < 420} classNames={classNames} />
            )}
          </>
        )}
      </div>
      {right === undefined || isEmpty ? null : (
        <Axis side="right" labels={right.labels} title={right.title} classNames={classNames} />
      )}
      {bottom === undefined || isEmpty ? null : (
        <Axis
          side="bottom"
          labels={bottom.labels}
          slot={bottom.slot}
          title={bottom.title}
          classNames={classNames}
        />
      )}
      <span className="uir-visually-hidden" aria-live="polite">
        {tooltip === null ? null : wordsOf(tooltip)}
      </span>
    </div>
  );
}
