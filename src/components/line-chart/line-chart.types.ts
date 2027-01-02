import type {
  CartesianChartProps,
  ChartElementProps,
  ChartSeries,
} from "../../internal/chart-types";
import type { PartClassNames } from "../../types";

/** One line of a line chart. */
export interface LineChartSeries extends ChartSeries {
  /** A line, or a line with the area under it filled. The `type` of the chart by default. */
  type?: "line" | "area" | undefined;
  /** Draws it dashed, such as for a forecast or a plan. @default false */
  dashed?: boolean | undefined;
}

/** Inner parts of a line chart, for `classNames`. */
export type LineChartPart =
  | "root"
  | "legend"
  | "legend-item"
  | "title"
  | "axis"
  | "plot"
  | "grid"
  | "line"
  | "area"
  | "dot"
  | "reference"
  | "crosshair"
  | "tooltip"
  | "empty"
  | "table";

export interface LineChartOwnProps extends CartesianChartProps {
  /**
   * What each value belongs to, in order: names, numbers or dates. Numbers and dates are placed by what they are,
   * so a gap of a week is wider than one of a day.
   */
  labels: readonly (string | number | Date)[];
  /** The lines. */
  series: readonly LineChartSeries[];
  /** What the lines are drawn as. @default "line" */
  type?: "line" | "area" | undefined;
  /** How the points are joined. @default "smooth" */
  curve?: "smooth" | "straight" | "step" | undefined;
  /** Adds the areas up, so that the top one is the total. Only for `type="area"`. @default false */
  stacked?: boolean | undefined;
  /** Dots on the lines: on the last value, on all, or none. @default "none" */
  dots?: "none" | "last" | "all" | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<LineChartPart> | undefined;
}

export type LineChartProps = ChartElementProps<LineChartOwnProps>;
