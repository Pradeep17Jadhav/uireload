import type { HTMLAttributes, ReactNode, Ref } from "react";
import type { Size, Tone } from "../../foundations";
import type { Messages } from "../../i18n";
import type { PartClassNames } from "../../types";

/** One part of the whole. */
export interface BreakdownBarItem {
  /** Only needed to keep the part's identity in a list that changes. */
  id?: string | undefined;
  /** Its name. */
  label: string;
  /** Its amount. Zero and less take no room. */
  value: number;
  /** Its colour. The tones are taken in turn when left out. */
  tone?: Tone | undefined;
  /** Any other colour, as a CSS value. */
  color?: string | undefined;
}

/** Inner parts of a breakdown bar, for `classNames`. */
export type BreakdownBarPart =
  "root" | "header" | "bar" | "segment" | "legend" | "item" | "mark" | "label" | "value";

export interface BreakdownBarOwnProps {
  /** The parts, in order. */
  items: readonly BreakdownBarItem[];
  /** What is divided: "Spending". The accessible name, and the heading with `showLabel`. */
  label: string;
  /** The whole. What the parts leave over is drawn as empty. @default their sum */
  total?: number | undefined;
  /** Shows the label above the bar. @default true */
  showLabel?: boolean | undefined;
  /** At the end of the label's line, such as the total. */
  summary?: ReactNode | undefined;
  /** The amount as text. Shown in the legend. @default the share, such as "40%" */
  formatValue?: ((value: number, share: number) => string) | undefined;
  /** Where the names are. `none` keeps them for screen readers only. @default "bottom" */
  legend?: "bottom" | "list" | "none" | undefined;
  /** Height of the bar. @default "md" */
  size?: Size | undefined;
  /** Replaces the built-in strings, for translation. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<BreakdownBarPart> | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLDivElement> | undefined;
}

export type BreakdownBarProps = BreakdownBarOwnProps &
  Omit<HTMLAttributes<HTMLDivElement>, keyof BreakdownBarOwnProps | "children">;
