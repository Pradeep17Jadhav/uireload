/** BarChart: separate amounts, side by side, as bars from 0. */

import { forwardRef, useMemo } from "react";
import { cx, useDefaultProps } from "../../internal";
import { CartesianChart } from "../../internal/chart-cartesian";
import { splitCartesian } from "../../internal/chart-split";
import type { BarChartProps } from "./bar-chart.types";

/**
 * Bars that compare amounts, upright or lying down, side by side or stacked.
 *
 * **Use when** separate amounts are compared: sales per month, profit per product, how often each score was given.
 *
 * **Use instead:** `BarList` for a ranking with names and links, `LineChart` for many points in time.
 *
 * **Note:** bars start at 0, because their length is what is compared. For profit and loss, give the series a `tone`
 * and a `negativeTone`.
 *
 * @example
 * ```tsx
 * import { BarChart } from "uireload/components/bar-chart";
 *
 * <BarChart
 *   label="Profit by month"
 *   labels={["Jan", "Feb", "Mar", "Apr"]}
 *   series={[{ label: "Profit", values: [420, -130, 260, 510], tone: "success", negativeTone: "danger" }]}
 *   formatValue={(value) => `€${value}`}
 * />;
 * ```
 */
export const BarChart = forwardRef<HTMLDivElement, BarChartProps>(function BarChart(inProps, ref) {
  const [shared, own] = splitCartesian(useDefaultProps("BarChart", inProps));
  const {
    labels,
    series,
    orientation = "vertical",
    stacked = false,
    gap = 0.3,
    maxBarSize = 40,
    animate = true,
    className,
    classNames,
    ...rest
  } = own;
  const isHorizontal = orientation === "horizontal";
  const drawn = useMemo(
    () =>
      series.map((item) => ({
        ...item,
        type: isHorizontal ? ("bar" as const) : (item.type ?? "bar"),
        axis: isHorizontal ? undefined : item.axis,
      })),
    [series, isHorizontal]
  );

  return (
    <div
      {...rest}
      ref={ref}
      className={cx("uir-chart", "uir-bar-chart", classNames?.root, className)}
      data-orientation={orientation}
      data-animate={animate ? "" : undefined}
    >
      <CartesianChart
        {...shared}
        labels={labels}
        series={drawn}
        placing="category"
        zero
        isHorizontal={isHorizontal}
        isStacked={stacked}
        gap={gap}
        maxBarSize={maxBarSize}
        classNames={classNames}
      />
    </div>
  );
});
