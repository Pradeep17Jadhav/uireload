import type { ElementType, HTMLAttributes, ReactNode, Ref } from "react";
import type { Size, Tone } from "../../foundations";
import type { Messages } from "../../i18n";
import type { PartClassNames } from "../../types";

/** One bar. */
export interface BarListItem {
  /** Stable identity. */
  id: string;
  /** Its name. */
  label: ReactNode;
  /** Its amount. Less than 0 is drawn in the `danger` colour. */
  value: number;
  /** Before the name, such as an icon or an `Avatar`. Hidden from assistive technology. */
  icon?: ReactNode | undefined;
  /** A quiet line under the name. */
  description?: ReactNode | undefined;
  /** After the amount, such as a `TrendValue`. */
  detail?: ReactNode | undefined;
  /** Its colour, instead of `tone`. */
  tone?: Tone | undefined;
  /** Makes the name a link. */
  href?: string | undefined;
  /** Where the link opens. Only with `href`. */
  target?: string | undefined;
  /** The link's `rel`, such as `"nofollow"`. Only with `href`; never defaulted. */
  rel?: string | undefined;
}

/** Inner parts of a bar list, for `classNames`. */
export type BarListPart =
  | "root"
  | "list"
  | "item"
  | "bar"
  | "icon"
  | "label"
  | "description"
  | "value"
  | "share"
  | "detail"
  | "more";

export interface BarListOwnProps {
  /** The bars. */
  items: readonly BarListItem[];
  /** What is compared: "Spending by category". The accessible name of the list. */
  label: string;
  /** `value` puts the largest first, and `none` keeps the order of `items`. @default "value" */
  order?: "value" | "none" | undefined;
  /** `behind` draws the bar under the text of its row, `below` as a thin line beneath it. @default "behind" */
  variant?: "behind" | "below" | undefined;
  /** The amount that fills the whole width. The largest one by default. */
  max?: number | undefined;
  /** Writes the share of the whole beside each amount. @default false */
  showShare?: boolean | undefined;
  /** The whole, for the shares. The sum of the amounts by default. */
  total?: number | undefined;
  /** Shows this many, with a button for the rest. */
  limit?: number | undefined;
  /** Writes an amount: `(value) => "€" + value`. */
  formatValue?: ((value: number) => string) | undefined;
  /** Makes each name a button. */
  onItemClick?: ((id: string) => void) | undefined;
  /** What renders a link: the link component of a router. @default "a" */
  linkComponent?: ElementType | undefined;
  /** Colour of the bars. @default "primary" */
  tone?: Tone | undefined;
  /** Height of the rows. @default "md" */
  size?: Size | undefined;
  /** Shown when there are no items. */
  empty?: ReactNode | undefined;
  /** Locale for writing numbers. The browser's by default. */
  locale?: string | undefined;
  /** Replaces the built-in strings, for translation. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<BarListPart> | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLDivElement> | undefined;
}

export type BarListProps = BarListOwnProps &
  Omit<HTMLAttributes<HTMLDivElement>, keyof BarListOwnProps | "children">;
