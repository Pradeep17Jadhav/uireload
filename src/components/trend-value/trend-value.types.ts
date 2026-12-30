import type { HTMLAttributes, ReactNode, Ref } from "react";
import type { Size, Tone } from "../../foundations";
import type { Messages } from "../../i18n";
import type { PartClassNames } from "../../types";

/** Inner parts of a trend value, for `classNames`. */
export type TrendValuePart = "root" | "icon" | "value" | "caption";

export interface TrendValueOwnProps {
  /** How much it changed. More than 0 is up, less is down. `null` when it is not known. */
  value: number | null;
  /** `percent` writes 4.2 as "4.2%", and `currency` needs a `currency`. @default "percent" */
  format?: "number" | "percent" | "currency" | undefined;
  /** The currency code, such as `"EUR"`. */
  currency?: string | undefined;
  /** Digits after the decimal point, at most. @default 2 */
  decimals?: number | undefined;
  /** Writes the amount in your own way. It gets the value without its sign. */
  formatValue?: ((amount: number) => string) | undefined;
  /** What shows the direction besides the colour: an arrow, a plus or minus, or both. @default "arrow" */
  sign?: "arrow" | "symbol" | "both" | undefined;
  /** Down is the good way, as for costs or errors. @default false */
  lowerIsBetter?: boolean | undefined;
  /** A colour of its own. Green for the good way and red for the other by default. */
  tone?: Tone | undefined;
  /** `soft` puts it on a tinted ground, `solid` on a full colour, and `outline` in a line. @default "text" */
  variant?: "text" | "soft" | "solid" | "outline" | undefined;
  /** Size of the text. `inherit` takes that of the text around it. @default "md" */
  size?: Size | "inherit" | undefined;
  /** After the value, in a quiet colour, such as "since May". */
  caption?: ReactNode | undefined;
  /** Locale for writing numbers. The browser's by default. */
  locale?: string | undefined;
  /** Replaces the built-in strings, for translation. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<TrendValuePart> | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLSpanElement> | undefined;
}

export type TrendValueProps = TrendValueOwnProps &
  Omit<HTMLAttributes<HTMLSpanElement>, keyof TrendValueOwnProps | "children">;
