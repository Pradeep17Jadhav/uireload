import type { HTMLAttributes, ReactNode, Ref } from "react";
import type { Size, Tone } from "../../foundations";
import type { Messages } from "../../i18n";
import type { PartClassNames } from "../../types";

/** A part of the scale with a meaning of its own. */
export interface MeterZone {
  /** Where it ends. The next one starts there. The last one goes to `max`, whatever it says. */
  upTo: number;
  /** Its colour. */
  tone: Tone;
  /** What it means: "Healthy". Read out with the value. */
  label?: string | undefined;
}

/** Inner parts of a meter, for `classNames`. */
export type MeterPart =
  | "root"
  | "header"
  | "label"
  | "value"
  | "track"
  | "zone"
  | "fill"
  | "marker"
  | "target"
  | "range"
  | "caption";

export interface MeterOwnProps {
  /** Where on the scale it is. */
  value: number;
  /** The start of the scale. @default 0 */
  min?: number | undefined;
  /** The end of the scale. @default 100 */
  max?: number | undefined;
  /** What is measured: "Storage". The accessible name, and the text above with `showLabel`. */
  label: string;
  /** Shows the label. @default true */
  showLabel?: boolean | undefined;
  /** Shows the value. @default true */
  showValue?: boolean | undefined;
  /** Writes a value: `(value) => value + " GB"`. */
  formatValue?: ((value: number) => string) | undefined;
  /** `bar` fills up to the value, `marker` puts a mark on the whole scale, `gauge` is half a circle. @default "bar" */
  variant?: "bar" | "marker" | "gauge" | undefined;
  /** Parts of the scale with their own colour. The value takes the colour of the part it is in. */
  zones?: readonly MeterZone[] | undefined;
  /** Colour without `zones`. @default "primary" */
  tone?: Tone | undefined;
  /** A line on the scale, such as a goal or a limit. */
  target?: number | undefined;
  /** What the line is: "Goal". Read out with the value. */
  targetLabel?: string | undefined;
  /** Writes the start and the end of the scale under it. @default false */
  showRange?: boolean | undefined;
  /** Text under the scale. */
  caption?: ReactNode | undefined;
  /** Height of the scale, or width of the gauge. @default "md" */
  size?: Size | undefined;
  /** Locale for writing numbers. The browser's by default. */
  locale?: string | undefined;
  /** Replaces the built-in strings, for translation. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<MeterPart> | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLDivElement> | undefined;
}

export type MeterProps = MeterOwnProps &
  Omit<HTMLAttributes<HTMLDivElement>, keyof MeterOwnProps | "children" | "role">;
