import type { Tone } from "../../foundations";
import type {
  CartesianChartProps,
  ChartElementProps,
  ChartSeries,
} from "../../internal/chart-types";
import type { PartClassNames } from "../../types";

/** One set of bars. */
export interface BarChartSeries extends ChartSeries {
  /** Bars, or a line over the bars. @default "bar" */
  type?: "bar" | "line" | undefined;
  /** The colour of the values below 0: `danger` for losses. */
  negativeTone?: Tone | undefined;
}

/** Inner parts of a bar chart, for `classNames`. */
export type BarChartPart =
  | "root"
  | "legend"
  | "legend-item"
  | "title"
  | "axis"
  | "plot"
  | "grid"
  | "bar"
  | "line"
  | "dot"
  | "reference"
  | "crosshair"
  | "tooltip"
  | "empty"
  | "table";

export interface BarChartOwnProps extends CartesianChartProps {
  /** What each bar belongs to, in order: names, numbers or dates. */
  labels: readonly (string | number | Date)[];
  /** The bars. Two or more series stand side by side, or on top of each other with `stacked`. */
  series: readonly BarChartSeries[];
  /** Which way the bars go. `horizontal` leaves room for long names, and draws no lines and no right axis. @default "vertical" */
  orientation?: "vertical" | "horizontal" | undefined;
  /** Puts the series on top of each other, so that a bar is their total. @default false */
  stacked?: boolean | undefined;
  /** The share of each place that is left empty, from 0 to 1. Close to 0 for a histogram. @default 0.3 */
  gap?: number | undefined;
  /** The widest that a bar gets, in pixels. @default 40 */
  maxBarSize?: number | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<BarChartPart> | undefined;
}

export type BarChartProps = ChartElementProps<BarChartOwnProps>;
