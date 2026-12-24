import type { CSSProperties, InputHTMLAttributes, ReactNode, Ref } from "react";
import type { Size, FieldStatus } from "../../foundations";
import type { PartClassNames, PartSlotProps } from "../../types";
import type { Messages } from "../../i18n";

/** The default option shape. Any object works with `getOptionLabel` / `getOptionKey`. */
export interface ComboboxOption {
  /** What the option stands for. Unique in the list. */
  value: string;
  /** The text shown and matched. */
  label: string;
  /** Shown but not selectable. */
  disabled?: boolean | undefined;
  /** Extra text under the label, also matched by the default filter. */
  description?: string | undefined;
  /** The heading it stands under. */
  group?: string | undefined;
}

/** Why the input's text changed. */
export type ComboboxInputReason = "input" | "select" | "clear" | "reset";

export type ComboboxPart =
  "root" | "label" | "control" | "input" | "helper" | "popup" | "listbox" | "group" | "option";

/** What `renderOption` is told about the option it draws. */
export interface ComboboxOptionState {
  /** It is the current value. */
  selected: boolean;
  /** It is highlighted by the keyboard or pointer. */
  active: boolean;
  /** It cannot be chosen. */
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
  onValueChange?: ((value: T | null) => void) | undefined;
  /** The old name of `onValueChange`, which still works. @deprecated Use `onValueChange`. */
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
  /**
   * The heading an option stands under. Groups come in the order of their first option. Defaults to
   * `option.group`.
   */
  getOptionGroup?: ((option: T) => string | undefined) | undefined;
  /** Whether an option is the current value. Defaults to comparing keys. */
  isOptionEqualToValue?: ((option: T, value: T) => boolean) | undefined;
  /**
   * Narrow the options for the current text. Defaults to a case- and accent-insensitive
   * "contains" match on the label. Return the list unchanged for server-side search.
   *
   * `false` shows the options as they come, for results that a server has filtered already.
   */
  filterOptions?: ((options: readonly T[], inputValue: string) => readonly T[]) | false | undefined;
  /** Custom content for one option. The option element and its ARIA stay the component's. */
  renderOption?: ((option: T, state: ComboboxOptionState) => ReactNode) | undefined;

  /** Marks the letters that were typed in each option. @default false */
  highlightMatches?: boolean | undefined;
  /**
   * Keep whatever the user typed when the field loses focus, instead of putting back the
   * selected option's label. For search boxes and free-text entry; read the text through
   * `onInputChange`.
   *
   * @default false
   */
  allowCustomValue?: boolean | undefined;
  /** Shows a loading row instead of "No options" while results are fetched. @default false */
  loading?: boolean | undefined;
  /** Text for the empty list. Defaults to the localised "No options". With `null` an empty list does not open. */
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
  /** Help or error text under the control, announced with it. */
  helperText?: ReactNode | undefined;
  /**
   * Keep the helper row's height even when there is no `helperText`, so a message
   * appearing on validation does not push the form down.
   *
   * @default false
   */
  reserveHelperSpace?: boolean | undefined;
  /** The value failed validation: danger colors and `aria-invalid`. Put the reason in `helperText`. @default false */
  invalid?: boolean | undefined;
  /**
   * Something to say about the value that is not an error: `warning`, `success` or `info`. Put the reason in
   * `helperText`. `invalid` goes before it.
   */
  status?: FieldStatus | undefined;
  /** Control size. @default "md" */
  size?: Size | undefined;
  /**
   * Puts the label inside the box, where a placeholder would be, and moves it up onto the edge once there
   * is a value or the field is in use. As `Textbox` does with `variant="outlined"`.
   *
   * @default false
   */
  floatingLabel?: boolean | undefined;

  /** Fills the width of the containing block. @default false */
  fullWidth?: boolean | undefined;
  /** Element before the text, such as a search icon. */
  startAdornment?: ReactNode | undefined;
  /** The list's maximum height. A number is pixels. */
  menuMaxHeight?: number | string | undefined;
  /** Class for the popup that holds the list. */
  popupClassName?: string | undefined;
  /** Replaces the built-in strings, for translation. `UIReloadConfigProvider` sets them for the whole app. */
  messages?: Messages | undefined;
  /** Extra class names per inner part, next to the stable `uir-*__<part>` classes. */
  classNames?: PartClassNames<ComboboxPart> | undefined;
  /** Native attributes per inner part. */
  slotProps?: PartSlotProps<ComboboxPart> | undefined;
  /** Merged onto the root element. */
  className?: string | undefined;
  /** Inline styles for the root element. */
  style?: CSSProperties | undefined;
  /** Forwarded to the `<input>`. */
  ref?: Ref<HTMLInputElement> | undefined;
}
