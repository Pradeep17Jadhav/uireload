import type { HTMLAttributes, Ref } from "react";
import type { Size } from "../../foundations";
import type { Messages } from "../../i18n";
import type { PartClassNames } from "../../types";

/** How long a period is. */
export type PeriodUnit = "day" | "week" | "month" | "quarter" | "year";

/** A period, with both of its ends in it. */
export interface Period {
  unit: PeriodUnit;
  /** Its first day, `YYYY-MM-DD`. */
  from: string;
  /** Its last day, `YYYY-MM-DD`. */
  to: string;
}

/** Inner parts of a period navigator, for `classNames`. */
export type PeriodNavigatorPart = "root" | "previous" | "label" | "next" | "today" | "units";

export interface PeriodNavigatorOwnProps {
  /** Any day of the period, `YYYY-MM-DD`, when controlled. */
  value?: string | undefined;
  /** Any day of the period to start with. Today by default. */
  defaultValue?: string | undefined;
  /** Called with the first day of the new period, and with the whole period. */
  onValueChange?: ((value: string, period: Period) => void) | undefined;
  /** How long a period is, when controlled. */
  unit?: PeriodUnit | undefined;
  /** How long a period is to start with. @default "month" */
  defaultUnit?: PeriodUnit | undefined;
  /** Called with the length that was chosen. */
  onUnitChange?: ((unit: PeriodUnit, period: Period) => void) | undefined;
  /** Lets the user choose between these lengths. */
  units?: readonly PeriodUnit[] | undefined;
  /** The first day there is, `YYYY-MM-DD`. */
  min?: string | undefined;
  /** The last day there is, `YYYY-MM-DD`. */
  max?: string | undefined;
  /** Adds a button that goes to the period of today. @default true */
  showToday?: boolean | undefined;
  /** First day of a week, 0 for Sunday to 6 for Saturday. From the locale by default. */
  weekStartsOn?: number | undefined;
  /** Writes the period in your own way. */
  formatPeriod?: ((period: Period) => string) | undefined;
  /** What is moved through: "Statement". The accessible name of the group. */
  label?: string | undefined;
  /** Size of the controls. @default "md" */
  size?: Size | undefined;
  /** Not usable. @default false */
  disabled?: boolean | undefined;
  /** Locale for dates. The browser's by default. */
  locale?: string | undefined;
  /** Replaces the built-in strings, for translation. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<PeriodNavigatorPart> | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLDivElement> | undefined;
}

export type PeriodNavigatorProps = PeriodNavigatorOwnProps &
  Omit<HTMLAttributes<HTMLDivElement>, keyof PeriodNavigatorOwnProps | "children">;
