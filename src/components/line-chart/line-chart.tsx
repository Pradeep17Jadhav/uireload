/** LineChart: values over time or along a scale, joined by lines. */

import { forwardRef, useMemo } from "react";
import { cx, useDefaultProps } from "../../internal";
import { CartesianChart } from "../../internal/chart-cartesian";
import { splitCartesian } from "../../internal/chart-split";
import type { LineChartProps } from "./line-chart.types";

/**
 * Lines, or filled areas, that show how values change.
 *
 * **Use when** the shape over time matters: a balance, visitors per day, this year against last year.
 *
 * **Use instead:** `Sparkline` for a trend beside a number, `BarChart` to compare separate amounts.
 *
 * **Note:** keep `labels` and `series` the same objects between renders, such as with `useMemo`, when there are
 * thousands of values. A line starts at its lowest value and not at 0, unless you set `min={0}`.
 *
 * @example
 * ```tsx
 * import { LineChart } from "uireload/components/line-chart";
 *
 * <LineChart
 *   label="Visitors"
 *   labels={["Mon", "Tue", "Wed", "Thu", "Fri"]}
 *   series={[
 *     { label: "This week", values: [320, 410, 380, 460, 520] },
 *     { label: "Last week", values: [300, 340, 360, 350, 400], dashed: true },
 *   ]}
 * />;
 * ```
 */
export const LineChart = forwardRef<HTMLDivElement, LineChartProps>(
  function LineChart(inProps, ref) {
    const [shared, own] = splitCartesian(useDefaultProps("LineChart", inProps));
    const {
      labels,
      series,
      type = "line",
      curve = "smooth",
      stacked = false,
      dots = "none",
      animate = true,
      className,
      classNames,
      ...rest
    } = own;
    const drawn = useMemo(
      () => series.map((item) => ({ ...item, type: item.type ?? type, curve })),
      [series, type, curve]
    );

    return (
      <div
        {...rest}
        ref={ref}
        className={cx("uir-chart", "uir-line-chart", classNames?.root, className)}
        data-animate={animate ? "" : undefined}
      >
        <CartesianChart
          {...shared}
          labels={labels}
          series={drawn}
          placing="value"
          zero={drawn.some((item) => item.type === "area" && item.axis !== "right")}
          isStacked={stacked}
          dots={dots}
          classNames={classNames}
        />
      </div>
    );
  }
);
