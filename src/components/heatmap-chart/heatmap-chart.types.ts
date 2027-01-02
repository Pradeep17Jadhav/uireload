import type { ReactNode } from "react";
import type { Tone } from "../../foundations";
import type { ChartBaseProps, ChartElementProps } from "../../internal/chart-types";
import type { PartClassNames } from "../../types";

/** Inner parts of a heatmap chart, for `classNames`. */
export type HeatmapChartPart =
  "root" | "title" | "axis" | "plot" | "cell" | "value" | "legend" | "tooltip" | "empty" | "table";

export interface HeatmapChartOwnProps extends Omit<ChartBaseProps, "height"> {
  /** The names from top to bottom, such as the days of the week. */
  rows: readonly string[];
  /** The names from left to right, such as the hours of the day. */
  columns: readonly string[];
  /** A list of values for each row, with a value for each column. `null` leaves the place empty. */
  values: readonly (readonly (number | null)[])[];
  /**
   * How the values become colours. `sequential` goes from none to the largest. `diverging` has a second colour for
   * the values below 0, such as losses.
   * @default "sequential"
   */
  scale?: "sequential" | "diverging" | undefined;
  /** The value with the strongest colour. The largest one by default. */
  max?: number | undefined;
  /** Colour of the values. @default "primary", or "success" with `scale="diverging"` */
  tone?: Tone | undefined;
  /** Colour of the values below 0, with `scale="diverging"`. @default "danger" */
  negativeTone?: Tone | undefined;
  /** Writes the values in the squares. For few columns and short values. @default false */
  showValues?: boolean | undefined;
  /** Shows what the colours stand for. @default true */
  showLegend?: boolean | undefined;
  /** Writes a value: `(value) => "€" + value`. */
  formatValue?: ((value: number) => string) | undefined;
  /** What the rows are: "Weekday". Written beside them. */
  rowTitle?: string | undefined;
  /** What the columns are: "Hour". Written under them. */
  columnTitle?: string | undefined;
  /** Height of the drawing with its names. A number is pixels. @default 32 pixels for each row */
  height?: number | string | undefined;
  /** More about one square, under its value in the tooltip. */
  renderDetail?: ((row: number, column: number) => ReactNode) | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<HeatmapChartPart> | undefined;
}

export type HeatmapChartProps = ChartElementProps<HeatmapChartOwnProps>;
