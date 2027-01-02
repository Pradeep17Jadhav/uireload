/** ScatterChart: a point for each pair of numbers. */

import { forwardRef, useMemo, useRef } from "react";
import { cx, useDefaultProps, useLocale, useTranslator } from "../../internal";
import {
  ChartFrame,
  ChartLegend,
  inkOf,
  numberWriter,
  useActive,
  useHiddenSeries,
  usePlotSize,
  type Ink,
  type TooltipContent,
} from "../../internal/chart-frame";
import { ChartTable } from "../../internal/chart-table";
import { fitScale } from "../../internal/chart-scale";
import type { ChartNumberPlace } from "../../internal/chart-types";
import type {
  ScatterChartPoint,
  ScatterChartProps,
  ScatterChartSeries,
} from "./scatter-chart.types";

/** With more points than this, those of one colour are drawn as one path, without rings between them. */
const SEPARATE = 500;
/** How far from a point the pointer may be, in pixels. */
const REACH = 32;

interface Spot {
  series: number;
  point: ScatterChartPoint;
  x: number;
  y: number;
}

/**
 * A point for each pair of numbers, to see whether one goes with the other.
 *
 * **Use when** each thing has two amounts: price and size, time open and profit, plan and result.
 *
 * **Use instead:** `LineChart` when the points follow each other in time.
 *
 * **Note:** keep `series` the same object between renders, such as with `useMemo`, when there are thousands of
 * points.
 *
 * @example
 * ```tsx
 * import { ScatterChart } from "uireload/components/scatter-chart";
 *
 * <ScatterChart
 *   label="Rent by size"
 *   xTitle="Size"
 *   yTitle="Rent"
 *   formatX={(value) => `${value} m²`}
 *   formatY={(value) => `€${value}`}
 *   series={[
 *     {
 *       label: "Flats",
 *       points: [
 *         { x: 42, y: 780, label: "Mill Lane 4" },
 *         { x: 65, y: 990, label: "Park Road 12" },
 *         { x: 88, y: 1350, label: "Station Square 1" },
 *       ],
 *     },
 *   ]}
 * />;
 * ```
 */
export const ScatterChart = forwardRef<HTMLDivElement, ScatterChartProps>(
  function ScatterChart(inProps, ref) {
    const props = useDefaultProps("ScatterChart", inProps);
    const {
      series,
      label,
      xTitle,
      yTitle,
      xMin,
      xMax,
      yMin,
      yMax,
      formatX,
      formatY,
      lines,
      showGrid = true,
      renderDetail,
      height = 280,
      legend = series.length > 1 ? "top" : "none",
      hiddenSeries: _hidden,
      defaultHiddenSeries: _defaultHidden,
      onHiddenSeriesChange: _onHidden,
      animate = true,
      empty,
      dataTable,
      locale: localeProp,
      messages,
      className,
      classNames,
      ...rest
    } = props;
    const locale = useLocale(localeProp);
    const t = useTranslator(messages, locale);
    const plot = useRef<HTMLDivElement | null>(null);
    const size = usePlotSize(plot);
    const [hidden, toggle] = useHiddenSeries(props);
    const xCount = Math.min(8, Math.max(2, Math.round(size.width / 90)));
    const yCount = Math.min(6, Math.max(2, Math.round(size.height / 52)));

    const model = useMemo(() => {
      const shown = series.map((item, index) => ({
        ...item,
        key: item.id ?? item.label,
        ink: inkOf(item, index),
      }));
      const points = shown.flatMap((item, index) =>
        hidden.has(item.key)
          ? []
          : item.points
              .filter(({ x, y }) => Number.isFinite(x) && Number.isFinite(y))
              .map((point) => ({ series: index, point }))
      );
      const ends = (lines ?? []).flatMap(({ from, to }) => [from, to]);
      const all = [...points.map(({ point }) => point), ...ends];
      const x = fitScale(
        all.map((point) => point.x),
        { min: xMin, max: xMax, count: xCount }
      );
      const y = fitScale(
        all.map((point) => point.y),
        { min: yMin, max: yMax, count: yCount }
      );
      const spots: Spot[] = points
        .map((entry) => ({ ...entry, x: x.at(entry.point.x), y: 100 - y.at(entry.point.y) }))
        .sort((a, b) => a.x - b.x);
      return { shown, x, y, spots };
    }, [series, hidden, lines, xMin, xMax, yMin, yMax, xCount, yCount]);
    const { shown, spots } = model;
    const hasPoints = series.some((item) => item.points.length > 0);

    const inkAt = ({ series: index, point }: Spot): Ink => {
      const item = shown[index];
      return point.y < 0 && item?.negativeTone !== undefined
        ? { "data-tone": item.negativeTone }
        : (item?.ink ?? {});
    };

    const writeX = useMemo(
      () => numberWriter(locale, Math.max(Math.abs(model.x.min), Math.abs(model.x.max))),
      [locale, model.x.min, model.x.max]
    );
    const writeY = useMemo(
      () => numberWriter(locale, Math.max(Math.abs(model.y.min), Math.abs(model.y.max))),
      [locale, model.y.min, model.y.max]
    );
    const wordX = (value: number, place: ChartNumberPlace): string =>
      formatX?.(value, place) ?? writeX(value, place);
    const wordY = (value: number, place: ChartNumberPlace): string =>
      formatY?.(value, place) ?? writeY(value, place);

    /** Which point it is, where there is something to tell it by. */
    const nameOf = (point: ScatterChartPoint, of: ScatterChartSeries): string =>
      [point.label, series.length > 1 ? of.label : undefined].filter(Boolean).join(", ");
    const isNamed =
      series.length > 1 || series.some((entry) => entry.points.some((point) => point.label));

    const active = useActive(spots.length, {
      first: 0,
      nearest: (x, y, box) => {
        let near: number | null = null;
        let best = REACH ** 2;
        for (const [index, spot] of spots.entries()) {
          const away =
            (((spot.x - x) / 100) * box.width) ** 2 + (((spot.y - y) / 100) * box.height) ** 2;
          if (away < best) {
            best = away;
            near = index;
          }
        }
        return near;
      },
    });
    const spot = active.at === null ? undefined : spots[active.at];
    const item = spot === undefined ? undefined : shown[spot.series];
    const tooltip: TooltipContent | null =
      spot === undefined || item === undefined
        ? null
        : {
            x: spot.x,
            y: spot.y,
            title: nameOf(spot.point, item),
            rows: [
              { key: "x", label: xTitle, value: wordX(spot.point.x, "value"), ink: inkAt(spot) },
              { key: "y", label: yTitle, value: wordY(spot.point.y, "value"), ink: inkAt(spot) },
            ],
            detail: renderDetail?.(spot.point, item),
          };

    /* Drawn once for the points, and not again for each move of the pointer. */
    const marks = useMemo(() => {
      const isOnePath = spots.length > SEPARATE;
      const groups = new Map<string, { ink: Ink; spots: Spot[] }>();
      for (const entry of spots) {
        const ink = inkAt(entry);
        const key = `${entry.series}-${ink["data-tone"] ?? ""}`;
        const group = groups.get(key) ?? { ink, spots: [] };
        group.spots.push(entry);
        groups.set(key, group);
      }
      return (
        <>
          {showGrid ? (
            <g className={cx("uir-chart__grid", classNames?.grid)}>
              {model.y.ticks.map((tick) => (
                <line
                  key={`y${tick}`}
                  x1="0"
                  x2="100%"
                  y1={`${100 - model.y.at(tick)}%`}
                  y2={`${100 - model.y.at(tick)}%`}
                  data-zero={tick === 0 ? "" : undefined}
                />
              ))}
              {model.x.ticks.map((tick) => (
                <line
                  key={`x${tick}`}
                  x1={`${model.x.at(tick)}%`}
                  x2={`${model.x.at(tick)}%`}
                  y1="0"
                  y2="100%"
                  data-zero={tick === 0 ? "" : undefined}
                />
              ))}
            </g>
          ) : null}
          {(lines ?? []).map((line, index) => (
            <line
              key={index}
              className={cx("uir-chart__reference", classNames?.reference)}
              data-tone={line.tone}
              x1={`${model.x.at(line.from.x)}%`}
              y1={`${100 - model.y.at(line.from.y)}%`}
              x2={`${model.x.at(line.to.x)}%`}
              y2={`${100 - model.y.at(line.to.y)}%`}
            />
          ))}
          {[...groups].map(([key, group]) => (
            <g key={key} {...group.ink}>
              {isOnePath ? (
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="uir-chart__lines">
                  <path
                    className={cx("uir-scatter-chart__dots", classNames?.dot)}
                    vectorEffect="non-scaling-stroke"
                    d={group.spots.map(({ x, y }) => `M${x.toFixed(2)} ${y.toFixed(2)}h0`).join("")}
                  />
                </svg>
              ) : (
                group.spots.map(({ x, y }, index) => (
                  <circle
                    key={index}
                    className={cx("uir-chart__dot", classNames?.dot)}
                    cx={`${x}%`}
                    cy={`${y}%`}
                  />
                ))
              )}
            </g>
          ))}
        </>
      );
      // `inkAt` reads `shown`, which is part of the model.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [model, lines, showGrid, classNames]);

    /* Written once for the values, and not again for each move of the pointer. */
    const numbersTable = useMemo(
      () =>
        dataTable && hasPoints ? (
          <ChartTable
            show={dataTable}
            label={label}
            head={isNamed ? ["", xTitle, yTitle] : [xTitle, yTitle]}
            rows={series.flatMap((entry) =>
              entry.points
                .filter(({ x, y }) => Number.isFinite(x) && Number.isFinite(y))
                .map((point) => [
                  ...(isNamed ? [nameOf(point, entry)] : []),
                  wordX(point.x, "value"),
                  wordY(point.y, "value"),
                ])
            )}
            classNames={classNames}
          />
        ) : null,
      // The words follow the formats and the model.
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [dataTable, label, series, xTitle, yTitle, formatX, formatY, model, locale, classNames]
    );

    const bar =
      legend === "none" ? null : (
        <ChartLegend
          entries={shown.map((entry) => ({
            key: entry.key,
            label: entry.label,
            ink: entry.ink,
            shape: "dot",
          }))}
          label={label}
          hidden={hidden}
          onToggle={toggle}
          classNames={classNames}
        />
      );

    return (
      <div
        {...rest}
        ref={ref}
        className={cx("uir-chart", "uir-scatter-chart", classNames?.root, className)}
        data-animate={animate ? "" : undefined}
      >
        {legend === "top" ? bar : null}
        <ChartFrame
          name={
            hasPoints
              ? `${label}: ${xTitle} ${wordX(model.x.min, "value")} – ${wordX(model.x.max, "value")}, ${yTitle} ${wordY(model.y.min, "value")} – ${wordY(model.y.max, "value")}`
              : `${label}: ${t("sparkline.empty")}`
          }
          role={t("chart.role")}
          height={height}
          plot={plot}
          size={size}
          left={{
            title: yTitle,
            labels: model.y.ticks.map((tick) => ({
              at: 100 - model.y.at(tick),
              text: wordY(tick, "axis"),
            })),
          }}
          bottom={{
            title: xTitle,
            labels: model.x.ticks.map((tick) => ({
              at: model.x.at(tick),
              text: wordX(tick, "axis"),
            })),
          }}
          tooltip={tooltip}
          empty={hasPoints ? undefined : (empty ?? t("sparkline.empty"))}
          handlers={active.handlers}
          classNames={classNames}
          overlay={(lines ?? []).map((line, index) =>
            line.label === undefined ? null : (
              <span
                key={index}
                className="uir-chart__reference-label"
                style={{
                  insetInlineEnd: `${100 - model.x.at(Math.max(line.from.x, line.to.x))}%`,
                  insetBlockStart: `${100 - model.y.at(line.to.x >= line.from.x ? line.to.y : line.from.y)}%`,
                }}
                data-low={
                  model.y.at(line.to.x >= line.from.x ? line.to.y : line.from.y) > 85
                    ? ""
                    : undefined
                }
              >
                {line.label}
              </span>
            )
          )}
        >
          {marks}
          {spot === undefined ? null : (
            <g {...inkAt(spot)}>
              <circle
                className={cx("uir-chart__dot", classNames?.dot)}
                data-active=""
                cx={`${spot.x}%`}
                cy={`${spot.y}%`}
              />
            </g>
          )}
        </ChartFrame>
        {legend === "bottom" ? bar : null}
        {numbersTable}
      </div>
    );
  }
);
