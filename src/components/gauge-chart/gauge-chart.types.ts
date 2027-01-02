import type { ReactNode } from "react";
import type { Tone } from "../../foundations";
import type {
  ChartBaseProps,
  ChartElementProps,
  ChartNumberPlace,
} from "../../internal/chart-types";
import type { PartClassNames } from "../../types";

/** A part of the scale with a meaning of its own. */
export interface GaugeChartZone {
  /** Where it ends. The next one starts there. The last one goes to `max`, whatever it says. */
  upTo: number;
  /** Its colour. */
  tone: Tone;
  /** What it means: "Healthy". Read out with the value. */
  label?: string | undefined;
}

/** Inner parts of a gauge chart, for `classNames`. */
export type GaugeChartPart =
  | "root"
  | "dial"
  | "zone"
  | "fill"
  | "tick"
  | "needle"
  | "target"
  | "value"
  | "label"
  | "caption"
  | "table";

export interface GaugeChartOwnProps extends Omit<ChartBaseProps, "height" | "empty"> {
  /** Where the needle points. Outside the scale it stays at the end. */
  value: number;
  /** The start of the scale. @default 0 */
  min?: number | undefined;
  /** The end of the scale. @default 100 */
  max?: number | undefined;
  /** Shows the label under the value. @default true */
  showLabel?: boolean | undefined;
  /** Writes a value. `place` is `axis` around the dial, where it has to be short. */
  formatValue?: ((value: number, place: ChartNumberPlace) => string) | undefined;
  /** Parts of the scale with their own colour, such as good and bad. */
  zones?: readonly GaugeChartZone[] | undefined;
  /** Colour of the part up to the value, without `zones`. @default "primary" */
  tone?: Tone | undefined;
  /** A mark on the scale, such as a goal or a limit. */
  target?: number | undefined;
  /** What the mark is: "Goal". Read out with the value. */
  targetLabel?: string | undefined;
  /** Writes numbers around the dial. @default true */
  showTicks?: boolean | undefined;
  /** Width of the dial. A number is pixels. It gets smaller where there is less room. @default 240 */
  size?: number | string | undefined;
  /** Text under the dial. */
  caption?: ReactNode | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<GaugeChartPart> | undefined;
}

export type GaugeChartProps = ChartElementProps<GaugeChartOwnProps>;
