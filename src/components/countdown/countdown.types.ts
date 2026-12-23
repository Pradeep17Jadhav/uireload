import type { HTMLAttributes, ReactNode, Ref } from "react";
import type { Size, Tone } from "../../foundations";
import type { Messages } from "../../i18n";
import type { PartClassNames, PartSlotProps } from "../../types";

export type CountdownUnit = "days" | "hours" | "minutes" | "seconds";

/**
 * - `clock`: `2:05:09`, in the text around it.
 * - `words`: `2 hours 5 minutes 9 seconds`.
 * - `boxes`: a box for each unit with its name under it, for a launch or a sale.
 * - `ring`: a clock in a ring that empties, for a short time such as a question in a quiz.
 */
export type CountdownVariant = "clock" | "words" | "boxes" | "ring";

/** Inner parts of a countdown, for `classNames` and `slotProps`. */
export type CountdownPart = "root" | "label" | "time" | "unit" | "number" | "name" | "separator";

export interface CountdownOwnProps {
  /** The moment to count to: a `Date`, milliseconds or an ISO text. */
  to?: Date | number | string | undefined;
  /** How long to count, in seconds, from the moment it is shown. Used when `to` is not given. */
  seconds?: number | undefined;
  /** Counts the time since `to`, or since it was shown, instead of the time left. @default "down" */
  direction?: "down" | "up" | undefined;
  /** Holds the time where it is. @default false */
  paused?: boolean | undefined;
  /** The units it shows. By default from the largest that is needed to seconds. What is left out goes to the next one. */
  units?: readonly CountdownUnit[] | undefined;
  /** What it looks like. @default "clock" */
  variant?: CountdownVariant | undefined;
  /** Names of the units in `words` and `boxes`: "hours", "hr" or "h". @default "long" */
  unitNames?: "long" | "short" | "narrow" | undefined;
  /** What stands between the numbers of `clock` and `boxes`. A colon in `clock` by default, and nothing in `boxes`. */
  separator?: ReactNode | undefined;
  /** What it counts to: "Offer ends in". Read out with the time. */
  label?: ReactNode | undefined;
  /** Where the label is. @default "top" */
  labelPosition?: "top" | "start" | undefined;
  /** Moves each digit in as it changes. @default true */
  animated?: boolean | undefined;
  /** From this many seconds left it turns to `urgentTone`. */
  urgentBelow?: number | undefined;
  /** The colour it turns to. @default "danger" */
  urgentTone?: Tone | undefined;
  /** Shown in place of the time when none is left. */
  finishedContent?: ReactNode | undefined;
  /** Called once, when no time is left. Not for a moment that had passed before it was shown. */
  onFinish?: (() => void) | undefined;
  /** Language of the numbers and names. The provider's, then the browser's by default. */
  locale?: string | undefined;
  /** Colour, by meaning. @default "neutral" */
  tone?: Tone | undefined;
  /** Size of the component. @default "md" */
  size?: Size | undefined;
  /** Replaces the built-in strings, for translation. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<CountdownPart> | undefined;
  /** Native attributes per inner part. */
  slotProps?: PartSlotProps<CountdownPart> | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLDivElement> | undefined;
}

export type CountdownProps = CountdownOwnProps &
  Omit<HTMLAttributes<HTMLDivElement>, keyof CountdownOwnProps | "children">;
