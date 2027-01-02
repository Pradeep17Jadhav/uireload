import type { ReactNode } from "react";
import type {
  ChartBaseProps,
  ChartElementProps,
  ChartLegendProps,
  ChartSeries,
} from "../../internal/chart-types";
import type { PartClassNames } from "../../types";

/** One shape of a radar chart, with a value for each of the `labels`. */
export type RadarChartSeries = Omit<ChartSeries, "axis">;

/** Inner parts of a radar chart, for `classNames`. */
export type RadarChartPart =
  | "root"
  | "legend"
  | "legend-item"
  | "plot"
  | "grid"
  | "label"
  | "area"
  | "line"
  | "dot"
  | "tooltip"
  | "empty"
  | "table";

export interface RadarChartOwnProps extends ChartBaseProps, ChartLegendProps {
  /** What is scored, from the top and clockwise. Three or more, and best no more than eight. */
  labels: readonly string[];
  /** The shapes. More than three cover each other. */
  series: readonly RadarChartSeries[];
  /** The value in the middle. @default 0 */
  min?: number | undefined;
  /** The value at the edge. Chosen to fit the values by default. */
  max?: number | undefined;
  /** What the rings look like. @default "polygon" */
  shape?: "polygon" | "circle" | undefined;
  /** Writes a value. */
  formatValue?: ((value: number) => string) | undefined;
  /** More about one label, under its values in the tooltip. */
  renderDetail?: ((index: number) => ReactNode) | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<RadarChartPart> | undefined;
}

export type RadarChartProps = ChartElementProps<RadarChartOwnProps>;
