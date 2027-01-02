/** RadarChart: the scores of one or a few things on several scales, around a circle. */

import { forwardRef, useRef } from "react";
import { cx, useDefaultProps, useLocale, useTranslator } from "../../internal";
import {
  ChartFrame,
  ChartLegend,
  inkOf,
  numberWriter,
  useActive,
  useHiddenSeries,
  usePlotSize,
  type TooltipContent,
} from "../../internal/chart-frame";
import { ChartTable } from "../../internal/chart-table";
import { fitScale, isKnown } from "../../internal/chart-scale";
import type { RadarChartProps } from "./radar-chart.types";

/** The share of the box that the rings take. The names go in the rest. */
const REACH = 0.76;

/** Room for the names on each side of the rings, in pixels. The stylesheet has the same. */
const SIDE = 48;

/**
 * Scores on several scales, drawn around a middle as one shape.
 *
 * **Use when** three to eight scores with the same scale make up one picture, such as strengths and weak spots.
 *
 * **Use instead:** `BarChart` to compare the scores exactly, `Meter` for a single one.
 *
 * **Note:** all labels share one scale, so bring the scores to the same one first, such as 0 to 100.
 *
 * @example
 * ```tsx
 * import { RadarChart } from "uireload/components/radar-chart";
 *
 * <RadarChart
 *   label="Review"
 *   labels={["Quality", "Speed", "Price", "Service", "Range"]}
 *   max={100}
 *   series={[
 *     { label: "This year", values: [82, 64, 71, 90, 55] },
 *     { label: "Last year", values: [70, 68, 60, 78, 58] },
 *   ]}
 * />;
 * ```
 */
export const RadarChart = forwardRef<HTMLDivElement, RadarChartProps>(
  function RadarChart(inProps, ref) {
    const props = useDefaultProps("RadarChart", inProps);
    const {
      labels,
      series,
      label,
      min = 0,
      max,
      shape = "polygon",
      formatValue,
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

    const all = series.map((item, index) => ({
      ...item,
      key: item.id ?? item.label,
      ink: inkOf(item, index),
    }));
    const shown = all.filter((item) => !hidden.has(item.key));
    /* The hidden ones count too, so that the shapes left do not change size. */
    const known = series.flatMap((item) => item.values.filter(isKnown));
    const scale = fitScale(known, { min, max, count: 4 });
    const number = numberWriter(locale, scale.max);
    const write = (value: number): string => formatValue?.(value) ?? number(value, "value");
    const isEmpty = known.length === 0 || labels.length === 0;

    /** The direction of a label, from the top and clockwise. */
    const turn = (index: number): readonly [number, number] => {
      const angle = (index / labels.length) * 2 * Math.PI;
      return [Math.sin(angle), -Math.cos(angle)];
    };
    /** A place on the way to a label, in a box of 100 by 100. */
    const place = (index: number, share: number): readonly [number, number] => {
      const [x, y] = turn(index);
      return [50 + x * 50 * REACH * share, 50 + y * 50 * REACH * share];
    };
    const outline = (points: readonly (readonly [number, number])[]): string =>
      points.length === 0
        ? ""
        : `M${points.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join("L")}Z`;
    const pointsOf = (values: readonly (number | null)[]) =>
      labels.flatMap((_, index) => {
        const value = values[index];
        return isKnown(value) ? [{ index, at: place(index, scale.at(value) / 100) }] : [];
      });

    const active = useActive(labels.length, {
      first: 0,
      nearest: (x, y, box) => {
        const across = ((x - 50) / 100) * box.width;
        const down = ((y - 50) / 100) * box.height;
        const share = Math.atan2(across, -down) / (2 * Math.PI);
        return Math.round((share < 0 ? share + 1 : share) * labels.length) % labels.length;
      },
    });
    const { at } = active;
    const box = Math.max(0, Math.min(size.width - 2 * SIDE, size.height));
    const spot = at === null ? null : place(at, 0.6);
    const tooltip: TooltipContent | null =
      at === null || spot === null
        ? null
        : {
            x: 50 + ((spot[0] - 50) * box) / size.width,
            y: 50 + ((spot[1] - 50) * box) / size.height,
            title: labels[at],
            rows: shown.map((item) => {
              const value = item.values[at];
              return {
                key: item.key,
                label: item.label,
                value: isKnown(value) ? write(value) : "–",
                ink: item.ink,
              };
            }),
            detail: renderDetail?.(at),
          };

    const bar =
      legend === "none" ? null : (
        <ChartLegend
          entries={all.map((item) => ({
            key: item.key,
            label: item.label,
            ink: item.ink,
            shape: "line",
          }))}
          label={label}
          hidden={hidden}
          onToggle={toggle}
          classNames={classNames}
        />
      );
    const summary = shown
      .map(
        (item) =>
          `${item.label}: ${labels
            .map((name, index) => {
              const value = item.values[index];
              return `${name} ${isKnown(value) ? write(value) : "–"}`;
            })
            .join(", ")}`
      )
      .join("; ");

    return (
      <div
        {...rest}
        ref={ref}
        className={cx("uir-chart", "uir-radar-chart", classNames?.root, className)}
        data-animate={animate ? "" : undefined}
      >
        {legend === "top" ? bar : null}
        <ChartFrame
          name={`${label}: ${isEmpty ? t("sparkline.empty") : summary}`}
          role={t("chart.role")}
          height={height}
          plot={plot}
          size={size}
          tooltip={tooltip}
          empty={isEmpty ? (empty ?? t("sparkline.empty")) : undefined}
          handlers={active.handlers}
          classNames={classNames}
          overlay={labels.map((name, index) => {
            const [x, y] = turn(index);
            return (
              <span
                key={index}
                className={cx("uir-radar-chart__label", classNames?.label)}
                data-active={index === at ? "" : undefined}
                style={{
                  ["--_across" as string]: (x * REACH).toFixed(4),
                  ["--_down" as string]: (y * REACH).toFixed(4),
                  /* It grows away from the rings: to the right on the right of them, up above them. */
                  transform: `translate(${(x * 50 - 50).toFixed(1)}%, ${(y * 50 - 50).toFixed(1)}%)`,
                }}
                aria-hidden="true"
              >
                {name}
              </span>
            );
          })}
        >
          <svg viewBox="0 0 100 100" width="100%" height="100%" className="uir-radar-chart__shapes">
            <g className={cx("uir-chart__grid", classNames?.grid)}>
              {scale.ticks
                .filter((tick) => tick > scale.min)
                .map((tick) =>
                  shape === "circle" ? (
                    <circle
                      key={tick}
                      cx="50"
                      cy="50"
                      r={(50 * REACH * scale.at(tick)) / 100}
                      vectorEffect="non-scaling-stroke"
                    />
                  ) : (
                    <path
                      key={tick}
                      d={outline(labels.map((_, index) => place(index, scale.at(tick) / 100)))}
                      vectorEffect="non-scaling-stroke"
                    />
                  )
                )}
              {labels.map((_, index) => {
                const [x, y] = place(index, 1);
                return (
                  <line
                    key={index}
                    x1="50"
                    y1="50"
                    x2={x}
                    y2={y}
                    data-zero={index === at ? "" : undefined}
                    vectorEffect="non-scaling-stroke"
                  />
                );
              })}
            </g>
            {shown.map((item) => {
              const points = pointsOf(item.values);
              const path = outline(points.map((point) => point.at));
              return (
                <g key={item.key} {...item.ink} className="uir-radar-chart__shape">
                  <path className={cx("uir-chart__area", classNames?.area)} d={path} />
                  <path
                    className={cx("uir-chart__line", classNames?.line)}
                    d={path}
                    vectorEffect="non-scaling-stroke"
                  />
                  {points.map((point) => (
                    <path
                      key={point.index}
                      className={cx("uir-radar-chart__dot", classNames?.dot)}
                      data-active={point.index === at ? "" : undefined}
                      d={`M${point.at[0]} ${point.at[1]}h0`}
                      vectorEffect="non-scaling-stroke"
                    />
                  ))}
                </g>
              );
            })}
          </svg>
        </ChartFrame>
        {legend === "bottom" ? bar : null}
        {dataTable && !isEmpty ? (
          <ChartTable
            show={dataTable}
            label={label}
            head={["", ...series.map((item) => item.label)]}
            rows={labels.map((name, index) => [
              name,
              ...series.map((item) => {
                const value = item.values[index];
                return isKnown(value) ? write(value) : t("calendarHeatmap.none");
              }),
            ])}
            classNames={classNames}
          />
        ) : null}
      </div>
    );
  }
);
