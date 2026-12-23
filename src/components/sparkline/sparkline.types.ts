import type { HTMLAttributes, ReactNode, Ref } from "react";
import type { Tone } from "../../foundations";
import type { Messages } from "../../i18n";
import type { PartClassNames } from "../../types";

/** One value with the words for it. */
export interface SparklinePoint {
  /** The value. `null` leaves a gap. */
  value: number | null;
  /** What it belongs to: "March". Shown and read out with the value. */
  label?: string | undefined;
}

/** Inner parts of a sparkline, for `classNames`. */
export type SparklinePart =
  "root" | "plot" | "line" | "area" | "bar" | "baseline" | "dot" | "tooltip" | "value";

export interface SparklineOwnProps {
  /** The values, oldest first. `null` leaves a gap. */
  values: readonly (number | null | SparklinePoint)[];
  /** What the values are: "Orders". Read out before a summary of them. */
  label?: string | undefined;
  /** What it is drawn as. @default "line" */
  type?: "line" | "area" | "bar" | undefined;
  /** How the points are joined. @default "smooth" */
  curve?: "smooth" | "straight" | "step" | undefined;
  /**
   * Colour. `trend` is green when the last value is above the first, red when it is below, and neutral when
   * they are the same.
   *
   * @default "primary"
   */
  tone?: Tone | "trend" | undefined;
  /** For `tone="trend"`: down is the good way, as for costs or errors. @default false */
  lowerIsBetter?: boolean | undefined;
  /** Width. A number is pixels. @default 96 */
  width?: number | string | undefined;
  /** Height. A number is pixels. @default 28 */
  height?: number | string | undefined;
  /** Fills the width there is. @default false */
  fullWidth?: boolean | undefined;
  /** Width of the line, in pixels. @default 2 */
  strokeWidth?: number | undefined;
  /** The value at the bottom. The lowest one by default, and 0 for bars. */
  min?: number | undefined;
  /** The value at the top. The highest one by default. */
  max?: number | undefined;
  /** A dashed line at this value, such as a target. */
  baseline?: number | undefined;
  /** Dots on the line: the last value, the lowest and the highest, or none. @default "none" */
  dots?: "none" | "last" | "extremes" | "all" | undefined;
  /** Writes the last value beside the line. A function draws something of its own. @default false */
  showValue?: boolean | ((last: number | null) => ReactNode) | undefined;
  /** Shows each value under the pointer, and with the arrow keys. It takes a stop for Tab. @default false */
  interactive?: boolean | undefined;
  /** Writes a value: `(value) => "€" + value`. */
  formatValue?: ((value: number) => string) | undefined;
  /** Draws itself from the start when it appears. @default true */
  animate?: boolean | undefined;
  /** Locale for writing numbers. The browser's by default. */
  locale?: string | undefined;
  /** Replaces the built-in strings, for translation. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<SparklinePart> | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLSpanElement> | undefined;
}

export type SparklineProps = SparklineOwnProps &
  Omit<HTMLAttributes<HTMLSpanElement>, keyof SparklineOwnProps | "children">;
