import type { HTMLAttributes, ReactNode, Ref } from "react";
import type { Size, Tone } from "../../foundations";
import type { PartClassNames } from "../../types";

/** One figure in a stat group. */
export interface StatGroupItem {
  /** Stable identity, for a list that changes. The position is used without it. */
  id?: string | undefined;
  /** The figure itself: a number, a price, a short word. */
  value: ReactNode;
  /** What the figure measures. */
  label: ReactNode;
  /** What the figure means, or how it is worked out. In a tooltip on the label, which gets a dotted line. */
  hint?: ReactNode | undefined;
  /** A line of detail under the label. */
  description?: ReactNode | undefined;
  /** A decorative icon before the figure. Hidden from assistive technology. */
  icon?: ReactNode | undefined;
  /** How much it changed, in percent. Drawn as a `TrendValue`. For anything else, pass a node. */
  trend?: ReactNode | undefined;
  /** Down is the good way for `trend`, as for costs. @default false */
  lowerIsBetter?: boolean | undefined;
  /** A small chart under the figure, such as a `Sparkline`. */
  chart?: ReactNode | undefined;
  /** Colour of this figure, instead of the group's. */
  tone?: Tone | undefined;
}

/** Inner parts of a stat group, for `classNames`. */
export type StatGroupPart =
  | "root"
  | "list"
  | "item"
  | "value"
  | "label"
  | "description"
  | "hint"
  | "icon"
  | "trend"
  | "chart";

export interface StatGroupOwnProps {
  /** The figures, in reading order. */
  items: readonly StatGroupItem[];
  /**
   * `joined` puts the figures in one framed strip with a hairline between them. `plain` drops the
   * frame and the lines, for a strip that sits inside another surface. `cards` makes a card of each
   * figure, with space between them.
   *
   * @default "joined"
   */
  layout?: "joined" | "plain" | "cards" | undefined;
  /**
   * How many columns when there is room. A narrow group falls back to two, and five or six to
   * three on the way.
   *
   * @default the number of items, up to 4
   */
  columns?: 1 | 2 | 3 | 4 | 5 | 6 | undefined;
  /** Where the text sits in each cell. @default "center" */
  align?: "start" | "center" | undefined;
  /** Size of the figures and the space around them. @default "md" */
  size?: Size | undefined;
  /** Colour of the figures. `neutral` is the text colour. @default "neutral" */
  tone?: Tone | undefined;

  /** How far the card seems to be above the page. @default "flat" */
  elevation?: "flat" | "raised" | "floating" | undefined;
  /** Shows placeholders in place of the figures. @default false */
  loading?: boolean | undefined;
  /** Locale for writing `trend`. The browser's by default. */
  locale?: string | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<StatGroupPart> | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLElement> | undefined;
}

export type StatGroupProps = StatGroupOwnProps &
  Omit<HTMLAttributes<HTMLElement>, keyof StatGroupOwnProps | "children">;
