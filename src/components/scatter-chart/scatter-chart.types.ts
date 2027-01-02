import type { Tone } from "../../foundations";
import type {
  ChartBaseProps,
  ChartColor,
  ChartElementProps,
  ChartLegendProps,
  ChartNumberPlace,
} from "../../internal/chart-types";
import type { PartClassNames } from "../../types";
import type { ReactNode } from "react";

/** One point of a scatter chart. */
export interface ScatterChartPoint {
  /** Where it is from left to right. */
  x: number;
  /** Where it is from bottom to top. */
  y: number;
  /** What it is: "Order 1042". Shown in the tooltip. */
  label?: string | undefined;
}

/** One group of points. */
export interface ScatterChartSeries extends ChartColor {
  /** Only needed when two series have the same `label`. */
  id?: string | undefined;
  /** Its name, for the legend and the tooltip. */
  label: string;
  /** The points, in any order. */
  points: readonly ScatterChartPoint[];
  /** The colour of the points whose `y` is below 0: `danger` for losses. */
  negativeTone?: Tone | undefined;
}

/** A dashed line between two places, such as "as planned". */
export interface ScatterChartLine {
  /** Where it starts. */
  from: { x: number; y: number };
  /** Where it ends. */
  to: { x: number; y: number };
  /** What it is. Written at its end. */
  label?: string | undefined;
  /** Its colour. Grey by default. */
  tone?: Tone | undefined;
}

/** Inner parts of a scatter chart, for `classNames`. */
export type ScatterChartPart =
  | "root"
  | "legend"
  | "legend-item"
  | "title"
  | "axis"
  | "plot"
  | "grid"
  | "dot"
  | "reference"
  | "tooltip"
  | "empty"
  | "table";

export interface ScatterChartOwnProps extends ChartBaseProps, ChartLegendProps {
  /** The groups of points. */
  series: readonly ScatterChartSeries[];
  /** What goes from left to right: "Hours open". Written under the axis and in the tooltip. */
  xTitle: string;
  /** What goes from bottom to top: "Profit". Written beside the axis and in the tooltip. */
  yTitle: string;
  /** The start of the scale from left to right. Chosen to fit the points by default. */
  xMin?: number | undefined;
  /** The end of the scale from left to right. */
  xMax?: number | undefined;
  /** The start of the scale from bottom to top. Chosen to fit the points by default. */
  yMin?: number | undefined;
  /** The end of the scale from bottom to top. */
  yMax?: number | undefined;
  /** Writes an `x`. `place` is `axis` where it has to be short. */
  formatX?: ((value: number, place: ChartNumberPlace) => string) | undefined;
  /** Writes a `y`. `place` is `axis` where it has to be short. */
  formatY?: ((value: number, place: ChartNumberPlace) => string) | undefined;
  /** Dashed lines between two places, such as a target or a trend. */
  lines?: readonly ScatterChartLine[] | undefined;
  /** Lines across the chart at the values of the axes. @default true */
  showGrid?: boolean | undefined;
  /** More about one point, under its values in the tooltip. */
  renderDetail?: ((point: ScatterChartPoint, series: ScatterChartSeries) => ReactNode) | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<ScatterChartPart> | undefined;
}

export type ScatterChartProps = ChartElementProps<ScatterChartOwnProps>;
