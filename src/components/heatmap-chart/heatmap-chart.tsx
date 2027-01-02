/** HeatmapChart: a square for each pair of row and column, coloured by its value. */

import { cloneElement, forwardRef, useMemo, useRef, type KeyboardEvent } from "react";
import {
  cx,
  useDefaultProps,
  useLocale,
  useTranslator,
  hasModifier,
  formatNumber,
} from "../../internal";
import {
  ChartFrame,
  textRoom,
  useActive,
  usePlotSize,
  type TooltipContent,
} from "../../internal/chart-frame";
import { ChartTable } from "../../internal/chart-table";
import { labelsThatFit, isKnown } from "../../internal/chart-scale";
import type { HeatmapChartProps } from "./heatmap-chart.types";

/** The squares of the legend, on each side of 0. */
const STEPS = [0.25, 0.5, 0.75, 1];

const ACTIVE = { "data-active": "" } as Record<string, string>;

/**
 * A grid of squares coloured by their values, to find the busy and the quiet places.
 *
 * **Use when** each value belongs to two things: weekday and hour, product and region.
 *
 * **Use instead:** `CalendarHeatmap` for a value per day, `Table` when the exact numbers matter.
 *
 * **Note:** colour cannot be read exactly, so each value is also shown under the pointer and with the arrow keys.
 * Use `showValues` when there is room for them.
 *
 * @example
 * ```tsx
 * import { HeatmapChart } from "uireload/components/heatmap-chart";
 *
 * <HeatmapChart
 *   label="Orders by weekday and time"
 *   rows={["Mon", "Tue", "Wed"]}
 *   columns={["Morning", "Noon", "Evening"]}
 *   values={[
 *     [12, 30, 18],
 *     [9, 34, 22],
 *     [14, 28, 41],
 *   ]}
 *   showValues
 * />;
 * ```
 */
export const HeatmapChart = forwardRef<HTMLDivElement, HeatmapChartProps>(
  function HeatmapChart(inProps, ref) {
    const {
      rows,
      columns,
      values,
      label,
      scale = "sequential",
      max: maxProp,
      tone = scale === "diverging" ? "success" : "primary",
      negativeTone = "danger",
      showValues = false,
      showLegend = true,
      formatValue,
      rowTitle,
      columnTitle,
      height = rows.length * 32 + 32,
      renderDetail,
      animate = true,
      empty,
      dataTable,
      locale: localeProp,
      messages,
      className,
      classNames,
      ...rest
    } = useDefaultProps("HeatmapChart", inProps);
    const locale = useLocale(localeProp);
    const t = useTranslator(messages, locale);
    const plot = useRef<HTMLDivElement | null>(null);
    const size = usePlotSize(plot);
    const write = (value: number): string => formatValue?.(value) ?? formatNumber(value, locale);

    const known = useMemo(() => values.flatMap((row) => row.filter(isKnown)), [values]);
    const [low, high] = useMemo(
      () =>
        known.reduce(
          ([least, most], value) => [Math.min(least, value), Math.max(most, value)] as const,
          [Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY] as const
        ),
      [known]
    );
    const largest =
      maxProp ??
      (scale === "diverging" ? Math.max(Math.abs(low), Math.abs(high)) : Math.max(high, 0));
    const isEmpty = known.length === 0 || rows.length === 0 || columns.length === 0;

    const wide = 100 / Math.max(1, columns.length);
    const tall = 100 / Math.max(1, rows.length);
    const toneOf = (value: number) => (scale === "diverging" && value < 0 ? negativeTone : tone);

    const active = useActive(rows.length * columns.length, {
      first: 0,
      nearest: (x, y) =>
        Math.min(rows.length - 1, Math.max(0, Math.floor(y / tall))) * columns.length +
        Math.min(columns.length - 1, Math.max(0, Math.floor(x / wide))),
    });
    const { at, setAt } = active;
    const row = at === null ? 0 : Math.floor(at / columns.length);
    const column = at === null ? 0 : at % columns.length;
    const value = values[row]?.[column];

    /* Two ways to go, and the edges of the grid hold. */
    const onKeyDown = (event: KeyboardEvent<HTMLElement>): void => {
      if (hasModifier(event)) return;
      const by: Partial<Record<string, readonly [number, number]>> = {
        ArrowUp: [-1, 0],
        ArrowDown: [1, 0],
        ArrowLeft: [0, -1],
        ArrowRight: [0, 1],
      };
      const step = by[event.key];
      if (step === undefined || at === null) {
        if (event.key !== "ArrowUp" && event.key !== "ArrowDown") {
          active.handlers.onKeyDown(event);
          return;
        }
        setAt(0);
      } else {
        const nextRow = Math.min(rows.length - 1, Math.max(0, row + step[0]));
        const nextColumn = Math.min(columns.length - 1, Math.max(0, column + step[1]));
        setAt(nextRow * columns.length + nextColumn);
      }
      event.preventDefault();
    };

    const text = isKnown(value) ? write(value) : t("calendarHeatmap.none");
    const tooltip: TooltipContent | null =
      at === null
        ? null
        : {
            x: (column + 0.5) * wide,
            y: (row + 0.5) * tall,
            title: `${rows[row] ?? ""}, ${columns[column] ?? ""}`,
            rows: [
              {
                key: "value",
                label: "",
                value: text,
                ink: isKnown(value) ? { "data-tone": toneOf(value) } : { "data-slot": 0 },
              },
            ],
            detail: renderDetail?.(row, column),
          };

    /*
     * The cells do not change as the pointer goes over them, and there can be hundreds. They are made once,
     * and only the one it is on is drawn again.
     */
    const cells = useMemo(
      () =>
        rows.flatMap((_, y) =>
          columns.map((__, x) => {
            const cell = values[y]?.[x];
            const amount = isKnown(cell)
              ? scale === "diverging"
                ? Math.abs(cell)
                : Math.max(0, cell)
              : 0;
            const strength = largest > 0 ? Math.min(1, amount / largest) : 0;
            return (
              <rect
                key={`${y}-${x}`}
                className={cx("uir-heatmap-chart__cell", classNames?.cell)}
                data-tone={
                  isKnown(cell)
                    ? scale === "diverging" && cell < 0
                      ? negativeTone
                      : tone
                    : undefined
                }
                data-level={isKnown(cell) && strength === 0 ? 0 : undefined}
                style={{ ["--_strength" as string]: strength }}
                x={`${x * wide}%`}
                y={`${y * tall}%`}
                width={`${wide}%`}
                height={`${tall}%`}
              />
            );
          })
        ),
      [classNames?.cell, columns, largest, negativeTone, rows, scale, tall, tone, values, wide]
    );
    const numbers = useMemo(
      () =>
        showValues
          ? rows.map((_, y) =>
              columns.map((__, x) => {
                const cell = values[y]?.[x];
                return isKnown(cell) ? (
                  <text
                    key={`${y}-${x}`}
                    className={cx("uir-heatmap-chart__value", classNames?.value)}
                    x={`${(x + 0.5) * wide}%`}
                    y={`${(y + 0.5) * tall}%`}
                  >
                    {formatValue?.(cell) ?? formatNumber(cell, locale)}
                  </text>
                ) : null;
              })
            )
          : null,
      [classNames?.value, columns, formatValue, locale, rows, showValues, tall, values, wide]
    );

    const none = t("calendarHeatmap.none");
    /* Written once for the values, and not again for each move of the pointer. */
    const numbersTable = useMemo(
      () =>
        dataTable && !isEmpty ? (
          <ChartTable
            show={dataTable}
            label={label}
            head={[rowTitle ?? "", ...columns]}
            rows={rows.map((name, y) => [
              name,
              ...columns.map((_, x) => {
                const cell = values[y]?.[x];
                return isKnown(cell) ? write(cell) : none;
              }),
            ])}
            classNames={classNames}
          />
        ) : null,
      // `write` follows `formatValue`.
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [dataTable, label, rows, columns, values, rowTitle, formatValue, locale, none, classNames]
    );

    const centres = columns.map((_, index) => (index + 0.5) * wide);
    const fitting = labelsThatFit(centres, (textRoom(columns) / size.width) * 100);
    const swatch = (strength: number, name: string, key: string) => (
      <span
        key={key}
        className="uir-heatmap-chart__swatch"
        data-tone={name}
        data-level={strength === 0 ? 0 : undefined}
        style={{ ["--_strength" as string]: strength }}
      />
    );

    return (
      <div
        {...rest}
        ref={ref}
        className={cx("uir-chart", "uir-heatmap-chart", classNames?.root, className)}
        data-animate={animate ? "" : undefined}
        data-values={showValues ? "" : undefined}
      >
        <ChartFrame
          name={
            isEmpty
              ? `${label}: ${t("sparkline.empty")}`
              : `${label}: ${rows[0]} – ${rows.at(-1)}, ${columns[0]} – ${columns.at(-1)}, ${write(low)} – ${write(high)}`
          }
          role={t("chart.role")}
          height={height}
          plot={plot}
          size={size}
          left={{
            title: rowTitle,
            labels: rows.map((name, index) => ({ at: (index + 0.5) * tall, text: name })),
          }}
          bottom={{
            title: columnTitle,
            labels: fitting.map((index) => ({
              at: centres[index] ?? 0,
              text: columns[index] ?? "",
            })),
          }}
          tooltip={tooltip}
          empty={isEmpty ? (empty ?? t("sparkline.empty")) : undefined}
          handlers={{ ...active.handlers, onKeyDown }}
          classNames={classNames}
        >
          <g className="uir-chart__bars">
            {at === null
              ? cells
              : cells.map((cell, index) => (index === at ? cloneElement(cell, ACTIVE) : cell))}
          </g>
          {numbers}
        </ChartFrame>
        {showLegend && !isEmpty ? (
          <div className={cx("uir-heatmap-chart__legend", classNames?.legend)} aria-hidden="true">
            <span>{write(scale === "diverging" ? -largest : 0)}</span>
            {scale === "diverging"
              ? [...STEPS].reverse().map((step) => swatch(step, negativeTone, `low-${step}`))
              : null}
            {swatch(0, tone, "zero")}
            {STEPS.map((step) => swatch(step, tone, `${step}`))}
            <span>{write(largest)}</span>
          </div>
        ) : null}
        {numbersTable}
      </div>
    );
  }
);
