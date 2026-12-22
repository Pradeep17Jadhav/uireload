import type { ElementType, HTMLAttributes, ReactNode, Ref } from "react";
import type { Tone } from "../../foundations";
import type { Messages } from "../../i18n";
import type { PartClassNames } from "../../types";

/** One line of what a plan has. */
export interface PricingFeature {
  /** What it is. */
  label: ReactNode;
  /** `false` shows that the plan does not have it. @default true */
  included?: boolean | undefined;
  /** A smaller line under it. */
  description?: ReactNode | undefined;
}

/** Inner parts of a pricing card, for `classNames`. */
export type PricingCardPart =
  | "root"
  | "header"
  | "name"
  | "badge"
  | "description"
  | "price"
  | "original-price"
  | "period"
  | "note"
  | "action"
  | "features"
  | "features-title";

export interface PricingCardOwnProps {
  /** Name of the plan. */
  name: ReactNode;
  /** The price. A number is written in `currency`, and anything else is shown as it is: "Custom". */
  price: ReactNode;
  /** Currency of a number, such as `"INR"`. @default "USD" */
  currency?: string | undefined;
  /** Language of a number, such as `"en-IN"`. @default "en-US" */
  locale?: string | undefined;
  /** What the price is for: "per month". */
  period?: ReactNode | undefined;
  /** The price before a discount, struck through. */
  originalPrice?: ReactNode | undefined;
  /** Small print under the price: "Billed once a year". */
  note?: ReactNode | undefined;
  /** Who the plan is for. */
  description?: ReactNode | undefined;
  /** What the plan has. */
  features?: readonly (string | PricingFeature)[] | undefined;
  /** A line above the features: "Everything in Starter, and". */
  featuresTitle?: ReactNode | undefined;
  /** The button that chooses the plan. */
  action?: ReactNode | undefined;
  /** Makes the card stand out from the ones beside it. @default false */
  highlighted?: boolean | undefined;
  /** Beside the name: "Most popular". */
  badge?: ReactNode | undefined;
  /** Colour of a highlighted card and its badge. @default "primary" */
  tone?: Tone | undefined;
  /** Under the features. */
  children?: ReactNode | undefined;
  /** Element of the plan's name. @default "h3" */
  titleAs?: ElementType | undefined;
  /** Replaces the built-in strings, for translation. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<PricingCardPart> | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLElement> | undefined;
}

export type PricingCardProps = PricingCardOwnProps &
  Omit<HTMLAttributes<HTMLElement>, keyof PricingCardOwnProps>;
