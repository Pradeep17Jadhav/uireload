import type { ElementType, HTMLAttributes, ReactNode, Ref } from "react";
import type { Size, Tone, Variant } from "../../foundations";
import type { PartClassNames } from "../../types";
import type { Messages } from "../../i18n";

/** A change shown next to the main figure. */
export interface MetricPanelTrend {
  /** The change, such as "2.4%" or "₹1,200 today". */
  value: ReactNode;
  /** Draws an arrow, and is read out as "Up" or "Down". */
  direction?: "up" | "down" | undefined;
  /** Whether the change is good news. @default "success" for up, "danger" for down */
  tone?: Tone | undefined;
}

/** A supporting figure under the main one. */
export interface MetricPanelItem {
  /** Stable identity, for a list that changes. The position is used without it. */
  id?: string | undefined;
  /** What the figure measures. */
  label: ReactNode;
  /** The figure. */
  value: ReactNode;
}

/** Inner parts of a metric panel, for `classNames`. */
export type MetricPanelPart =
  | "root"
  | "body"
  | "header"
  | "label"
  | "actions"
  | "figure"
  | "value"
  | "trend"
  | "caption"
  | "content"
  | "items"
  | "item"
  | "item-label"
  | "item-value";

export interface MetricPanelOwnProps {
  /** What the main figure measures. A heading, so the panel can be found by its name. */
  label: ReactNode;
  /** The main figure. */
  value: ReactNode;
  /** How it has changed. */
  trend?: MetricPanelTrend | undefined;
  /** A quiet line under the figure, such as when it was updated. */
  caption?: ReactNode | undefined;
  /** Supporting figures, in a row under a hairline. */
  items?: readonly MetricPanelItem[] | undefined;
  /** A control at the end of the first row, such as a period `Select`. */
  actions?: ReactNode | undefined;
  /** Anything between the figure and the supporting ones: a chart, a `Loader`. */
  children?: ReactNode | undefined;
  /** How much the panel stands out, from `ghost` (no surface) to `solid`. @default "outline" */
  variant?: Variant | undefined;
  /** Colour of the panel when `soft` or `solid`. @default "primary" */
  tone?: Tone | undefined;

  /** How far the card seems to be above the page. @default "flat" */
  elevation?: "flat" | "raised" | "floating" | undefined;
  /** Size of the figure and the space around it. @default "md" */
  size?: Size | undefined;
  /** The label's element. Pick the rank that fits the page outline. @default "h3" */
  labelAs?: ElementType | undefined;
  /** Replaces the built-in strings, for translation. `UIReloadConfigProvider` sets them for the whole app. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<MetricPanelPart> | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLElement> | undefined;
}

export type MetricPanelProps = MetricPanelOwnProps &
  Omit<HTMLAttributes<HTMLElement>, keyof MetricPanelOwnProps>;
