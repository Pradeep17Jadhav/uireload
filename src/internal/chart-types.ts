/** The types that the charts share. Each chart exports the ones it uses. */

import type { HTMLAttributes, ReactNode, Ref } from "react";
import type { Tone } from "../foundations";
import type { Messages } from "../i18n";

/** Where a number is written: beside an axis, where it has to be short, or in full. */
export type ChartNumberPlace = "axis" | "value";

/** The colour of a line, a set of bars, a slice. The chart colours are taken in turn when both are left out. */
export interface ChartColor {
  /** A tone, for values with a meaning of their own, such as `danger` for losses. */
  tone?: Tone | undefined;
  /** Any other colour, as a CSS value. */
  color?: string | undefined;
}

/** One set of values, with a value for each of the `labels`. */
export interface ChartSeries extends ChartColor {
  /** Only needed when two series have the same `label`. */
  id?: string | undefined;
  /** Its name, for the legend and the tooltip. */
  label: string;
  /** A value for each label, in the same order. `null` leaves a gap. */
  values: readonly (number | null)[];
  /** The axis it is read on. `right` has a scale of its own, set with `rightAxis`. @default "left" */
  axis?: "left" | "right" | undefined;
}

/** A dashed line across the chart, such as a target or a limit. */
export interface ChartReference {
  /** Where it is on the value axis. */
  value: number;
  /** What it is: "Target". Written on the line. */
  label?: string | undefined;
  /** Its colour. Grey by default. */
  tone?: Tone | undefined;
  /** The axis it belongs to. @default "left" */
  axis?: "left" | "right" | undefined;
}

/** The scale of the values on the right. */
export interface ChartRightAxis {
  /** The value at the bottom. */
  min?: number | undefined;
  /** The value at the top. */
  max?: number | undefined;
  /** What the values are: "Trades". Written beside the axis. */
  title?: string | undefined;
  /** Writes a value of this axis. */
  formatValue?: ((value: number, place: ChartNumberPlace) => string) | undefined;
}

/** What every chart takes. */
export interface ChartBaseProps {
  /** What it shows: "Revenue by month". The accessible name. It is not drawn. */
  label: string;
  /** Height of the drawing with its axes, without the legend. A number is pixels. @default 280 */
  height?: number | string | undefined;
  /** Draws itself in when it appears. @default true */
  animate?: boolean | undefined;
  /** Shown instead of the drawing when there are no values. */
  empty?: ReactNode | undefined;
  /**
   * The numbers as a table, in the HTML. `"hidden"` is for screen readers and search engines only, and
   * `"visible"` shows it under the chart.
   */
  dataTable?: "hidden" | "visible" | false | undefined;
  /** Locale for writing numbers and dates. The browser's by default. */
  locale?: string | undefined;
  /** Replaces the built-in strings, for translation. */
  messages?: Messages | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLDivElement> | undefined;
}

/** What the charts with a legend that switches series on and off take. */
export interface ChartLegendProps {
  /** Where the names of the series are. Each one there hides and shows its series. @default "top" with two or more series */
  legend?: "top" | "bottom" | "none" | undefined;
  /** The series that are hidden, by `id` or `label`. */
  hiddenSeries?: readonly string[] | undefined;
  /** The series that are hidden at first. */
  defaultHiddenSeries?: readonly string[] | undefined;
  /** Called with the hidden series when somebody hides or shows one. */
  onHiddenSeriesChange?: ((hidden: string[]) => void) | undefined;
}

/** What `LineChart` and `BarChart` share. */
export interface CartesianChartProps extends ChartBaseProps, ChartLegendProps {
  /** The value at the start of the scale. Chosen to fit the values by default. */
  min?: number | undefined;
  /** The value at the end of the scale. Chosen to fit the values by default. */
  max?: number | undefined;
  /** Writes a value: `(value) => "€" + value`. `place` is `axis` where it has to be short. */
  formatValue?: ((value: number, place: ChartNumberPlace) => string) | undefined;
  /** Writes one of the `labels`. */
  formatLabel?: ((label: string | number | Date, place: ChartNumberPlace) => string) | undefined;
  /** Time zone for writing dates, such as `Asia/Kolkata`. The browser's by default. */
  timeZone?: string | undefined;
  /** What the values are: "Revenue". Written beside their axis. */
  valueTitle?: string | undefined;
  /** What the labels are: "Month". Written beside their axis. */
  labelTitle?: string | undefined;
  /** The scale on the right, for series with `axis="right"`. */
  rightAxis?: ChartRightAxis | undefined;
  /** Dashed lines at a value, such as a target. */
  references?: readonly ChartReference[] | undefined;
  /** Lines across the chart at the values of the axis. @default true */
  showGrid?: boolean | undefined;
  /** More about one label, under its values in the tooltip. */
  renderDetail?: ((index: number) => ReactNode) | undefined;
}

export type ChartElementProps<Own> = Own &
  Omit<HTMLAttributes<HTMLDivElement>, keyof Own | "children">;
