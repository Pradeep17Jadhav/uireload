import type { HTMLAttributes, ReactNode, Ref } from "react";
import type { Size, Tone } from "../../foundations";
import type { PartClassNames } from "../../types";
import type { Messages } from "../../i18n";

/** One choice in a filter bar. */
export interface FilterBarOption {
  /** Reported by `onValueChange`. */
  value: string;
  /** The pill's text. */
  label: ReactNode;
  /** Not selectable. */
  disabled?: boolean | undefined;
}

/** Inner parts of a filter bar, for `classNames`. */
export type FilterBarPart =
  "root" | "search" | "options" | "option" | "more" | "panel" | "end" | "status" | "actions";

export interface FilterBarOwnProps {
  /** The search text, when controlled. */
  searchValue?: string | undefined;
  /** The search text to start with, when uncontrolled. */
  defaultSearchValue?: string | undefined;
  /** Called on every change of the search text. */
  onSearchChange?: ((value: string) => void) | undefined;
  /** Placeholder of the search field. */
  searchPlaceholder?: string | undefined;
  /** Accessible name of the search field. @default "Search" */
  searchLabel?: string | undefined;
  /** The categories, one of which can be chosen. Give the first one a meaning of "all". */
  options?: readonly FilterBarOption[] | undefined;
  /** The chosen option's value, when controlled. `null` for none. */
  value?: string | null | undefined;
  /** The option chosen to start with, when uncontrolled. */
  defaultValue?: string | null | undefined;
  /** Called with the value of the option that was chosen. */
  onValueChange?: ((value: string) => void) | undefined;
  /** Accessible name of the row of options. @default "Filter" */
  optionsLabel?: string | undefined;
  /** Fields for finer filters. They are in a panel that a "Filters" button opens. */
  filters?: ReactNode | undefined;
  /** How many of those filters are set. Shown on the button. @default 0 */
  activeFilters?: number | undefined;
  /** Clears those filters. Adds a button for it to the panel. */
  onFiltersReset?: (() => void) | undefined;
  /** The text of the button. @default "Filters" */
  filtersLabel?: string | undefined;
  /** How many results match, such as "12 articles". Announced when it changes. */
  status?: ReactNode | undefined;
  /** Controls at the end of the bar, such as a sort `Select`. */
  actions?: ReactNode | undefined;
  /** Size of the field and the pills. @default "md" */
  size?: Size | undefined;
  /** Colour of the chosen pill. @default "primary" */
  tone?: Tone | undefined;
  /** Replaces the built-in strings, for translation. `UIReloadConfigProvider` sets them for the whole app. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<FilterBarPart> | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLDivElement> | undefined;
}

export type FilterBarProps = FilterBarOwnProps &
  Omit<HTMLAttributes<HTMLDivElement>, keyof FilterBarOwnProps | "children">;
