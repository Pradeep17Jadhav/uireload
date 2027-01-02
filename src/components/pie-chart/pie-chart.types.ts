import type { ReactNode } from "react";
import type { ChartBaseProps, ChartColor, ChartElementProps } from "../../internal/chart-types";
import type { PartClassNames } from "../../types";

/** One slice. */
export interface PieChartItem extends ChartColor {
  /** Only needed to keep the slice's identity in a list that changes. */
  id?: string | undefined;
  /** Its name. */
  label: string;
  /** Its amount. Zero and less take no room. */
  value: number;
}

/** Inner parts of a pie chart, for `classNames`. */
export type PieChartPart =
  | "root"
  | "plot"
  | "slice"
  | "center"
  | "legend"
  | "item"
  | "label"
  | "value"
  | "tooltip"
  | "empty"
  | "table";

export interface PieChartOwnProps extends Omit<ChartBaseProps, "height"> {
  /** The slices, from the top and clockwise. */
  items: readonly PieChartItem[];
  /** A ring, or a full circle. @default "donut" */
  type?: "donut" | "pie" | undefined;
  /** In the middle of a donut, such as the total. */
  center?: ReactNode | undefined;
  /** Width of the circle. A number is pixels. It gets smaller where there is less room. @default 200 */
  size?: number | string | undefined;
  /** Where the names and shares are. `none` keeps them for the tooltip and screen readers. @default "side" */
  legend?: "side" | "bottom" | "none" | undefined;
  /** The amount as text, in the legend and the tooltip. The share is from 0 to 1. @default the share, such as "40%" */
  formatValue?: ((value: number, share: number) => string) | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<PieChartPart> | undefined;
}

export type PieChartProps = ChartElementProps<PieChartOwnProps>;
