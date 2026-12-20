import type { CSSProperties, InputHTMLAttributes, ReactNode, Ref } from "react";
import type { Size } from "../../foundations";
import type { PartClassNames, PartSlotProps } from "../../types";

/** The default option shape. Any object works with `getOptionLabel` / `getOptionKey`. */
export interface ComboboxOption {
  value: string;
  label: string;
  disabled?: boolean | undefined;
  /** Extra text under the label, also matched by the default filter. */
  description?: string | undefined;
}

/** Why the input's text changed. */
export type ComboboxInputReason = "input" | "select" | "clear" | "reset";

export type ComboboxPart =
  "root" | "label" | "control" | "input" | "helper" | "popup" | "listbox" | "option";

/** What `renderOption` is told about the option it draws. */
export interface ComboboxOptionState {
  selected: boolean;
  active: boolean;
  disabled: boolean;
  /** The text being matched, for highlighting. */
  inputValue: string;
}

export interface ComboboxProps<T = ComboboxOption> extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "value" | "defaultValue" | "onChange" | "size" | "className" | "style" | "type" | "children"
> {
  /** The candidates. Filtered as the user types, unless `filterOptions` says otherwise. */
  options: readonly T[];
  /** Controlled selection. `null` is "nothing selected". */
  value?: T | null | undefined;
  /** Uncontrolled initial selection. */
  defaultValue?: T | null | undefined;
  /** Called with the new selection: an option, or `null` when cleared. */
  onChange?: ((value: T | null) => void) | undefined;
  /** Controlled text in the input. */
  inputValue?: string | undefined;
  /** Called on every text change, with the reason it changed. */
  onInputChange?: ((text: string, reason: ComboboxInputReason) => void) | undefined;
  /** The text shown for an option. Defaults to `option.label`, or `String(option)`. */
  getOptionLabel?: ((option: T) => string) | undefined;
  /** A stable key for an option. Defaults to `option.value`, or the label. */
  getOptionKey?: ((option: T) => string) | undefined;
  /** Whether an option is disabled. Defaults to `option.disabled`. */
  getOptionDisabled?: ((option: T) => boolean) | undefined;
  /** Whether an option is the current value. Defaults to comparing keys. */
  isOptionEqualToValue?: ((option: T, value: T) => boolean) | undefined;
  /**
   * Narrow the options for the current text. Defaults to a case- and accent-insensitive
   * "contains" match on the label. Return the list unchanged for server-side search.
   */
  filterOptions?: ((options: readonly T[], inputValue: string) => readonly T[]) | undefined;
  /** Custom content for one option. The option element and its ARIA stay the component's. */
  renderOption?: ((option: T, state: ComboboxOptionState) => ReactNode) | undefined;
  /**
   * Keep whatever the user typed when the field loses focus, instead of putting back the
   * selected option's label. For search boxes and free-text entry; read the text through
   * `onInputChange`.
   */
  allowCustomValue?: boolean | undefined;
  /** Shows a loading row instead of "No options" while results are fetched. */
  loading?: boolean | undefined;
  /** Text for the empty list. Defaults to the localised "No options". */
  noOptionsText?: ReactNode | undefined;
  /** Text for the loading row. Defaults to the localised "Loading". */
  loadingText?: ReactNode | undefined;
  /** A clear button while there is text. @default true */
  clearable?: boolean | undefined;
  /** Open the list when the input gains focus. @default false */
  openOnFocus?: boolean | undefined;
  /** Highlight the first match as the user types, so Enter picks it. @default true */
  autoHighlight?: boolean | undefined;
  /** Visible `<label for>`. */
  label?: ReactNode | undefined;
  helperText?: ReactNode | undefined;
  invalid?: boolean | undefined;
  size?: Size | undefined;
  fullWidth?: boolean | undefined;
  startAdornment?: ReactNode | undefined;
  /** The list's maximum height. A number is pixels. */
  menuMaxHeight?: number | string | undefined;
  popupClassName?: string | undefined;
  classNames?: PartClassNames<ComboboxPart> | undefined;
  slotProps?: PartSlotProps<ComboboxPart> | undefined;
  className?: string | undefined;
  style?: CSSProperties | undefined;
  ref?: Ref<HTMLInputElement> | undefined;
}
