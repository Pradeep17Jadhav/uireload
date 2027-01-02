import type { InputHTMLAttributes, ReactNode, Ref } from "react";
import type { Messages } from "../../i18n";
import type { Size, Tone, FieldStatus } from "../../foundations";
import type { PartClassNames, PartSlotProps } from "../../types";
import type { ComboboxInputReason } from "../combobox";

/** The default shape of an option. Any other shape works with `getOptionLabel` and `getOptionKey`. */
export interface MultiComboboxOption {
  /** Stable identity. */
  value: string;
  /** The text shown, searched and put on the chip. */
  label: string;
  /** A second line in the list. Searched too. */
  description?: string | undefined;
  /** Heading the option is listed under. */
  group?: string | undefined;
  /** Shows the option but does not let it be chosen. @default false */
  disabled?: boolean | undefined;
}

/** What `renderOption` is told about the row it draws. */
export interface MultiComboboxOptionState {
  selected: boolean;
  active: boolean;
  disabled: boolean;
  inputValue: string;
}

/** Handed to `renderChip`. */
export interface MultiComboboxChipState {
  /** Takes the option out of the selection. */
  remove: () => void;
  disabled: boolean;
}

/** Inner parts of a multi combobox, for `classNames` and `slotProps`. */
export type MultiComboboxPart =
  | "root"
  | "label"
  | "control"
  | "chips"
  | "chip"
  | "chip-remove"
  | "more"
  | "input"
  | "clear"
  | "toggle"
  | "helper"
  | "popup"
  | "listbox"
  | "group"
  | "option";

export interface MultiComboboxOwnProps<T = MultiComboboxOption> {
  /** Everything that can be chosen. */
  options: readonly T[];
  /** The chosen options, when controlled. */
  value?: readonly T[] | undefined;
  /** The options chosen to start with, when uncontrolled. */
  defaultValue?: readonly T[] | undefined;
  /** Called with the chosen options, in the order they were chosen. */
  onValueChange?: ((value: T[]) => void) | undefined;
  /** The typed text, when controlled. */
  inputValue?: string | undefined;
  /** Called with the typed text and why it changed. Use it to load options from a server. */
  onInputChange?: ((text: string, reason: ComboboxInputReason) => void) | undefined;
  /** Text of an option. Its `label` by default. */
  getOptionLabel?: ((option: T) => string) | undefined;
  /** Identity of an option. Its `value` by default, or its label. */
  getOptionKey?: ((option: T) => string) | undefined;
  /** Whether an option is off. Its `disabled` by default. */
  getOptionDisabled?: ((option: T) => boolean) | undefined;
  /** Heading for an option. Its `group` by default. Options of one group are listed together. */
  getOptionGroup?: ((option: T) => string | undefined) | undefined;
  /** Narrows the options for the typed text. Return them all when a server has filtered them already. */
  filterOptions?: ((options: readonly T[], inputValue: string) => readonly T[]) | undefined;
  /** Draws the content of a row. */
  renderOption?: ((option: T, state: MultiComboboxOptionState) => ReactNode) | undefined;

  /** Marks the letters that were typed in each option. @default false */
  highlightMatches?: boolean | undefined;
  /** Draws the content of a chip, in place of its text and remove button. */
  renderChip?: ((option: T, state: MultiComboboxChipState) => ReactNode) | undefined;
  /**
   * Makes an option from text that matches none, which adds a "create" row to the list. Return
   * `undefined` to turn the text down.
   */
  onCreateOption?: ((text: string) => T | undefined) | undefined;
  /** Characters that add the text before them, such as `[","]`. Pasted lists are split by them too. */
  separators?: readonly string[] | undefined;
  /** Most options that can be chosen. */
  maxSelected?: number | undefined;
  /** Chips shown while the field is not in use. The rest are counted: "+3 more". */
  maxVisibleChips?: number | undefined;
  /** Leaves chosen options out of the list. @default false */
  hideSelected?: boolean | undefined;
  /** Adds a row that chooses every listed option. @default false */
  showSelectAll?: boolean | undefined;
  /** Closes the list after each choice. @default false */
  closeOnSelect?: boolean | undefined;
  /** Keeps the typed text after a choice, to choose several matches in a row. @default false */
  keepInputOnSelect?: boolean | undefined;
  /** Shows a button that removes every choice. @default true */
  clearable?: boolean | undefined;
  /** Opens the list as soon as the field gets focus. @default false */
  openOnFocus?: boolean | undefined;
  /** Says that options are on their way. @default false */
  loading?: boolean | undefined;
  /** Shown when nothing matches. @default "No options" */
  noOptionsText?: ReactNode | undefined;
  /** Shown while loading. @default "Loading" */
  loadingText?: ReactNode | undefined;
  /** Visible label. */
  label?: ReactNode | undefined;
  /**
   * Puts the label inside the box, where a placeholder would be, and moves it up onto the edge once there
   * is a value or the field is in use. As `Textbox` does with `variant="outline"`.
   *
   * @default false
   */
  floatingLabel?: boolean | undefined;
  /** Help or error text under the field. */
  helperText?: ReactNode | undefined;
  /** Marks the field as having a problem. @default false */
  invalid?: boolean | undefined;
  /**
   * Something to say about the value that is not an error: `warning`, `success` or `info`. Put the reason in
   * `helperText`. `invalid` goes before it.
   */
  status?: FieldStatus | undefined;
  /** Decorative content before the chips, such as an icon. */
  startAdornment?: ReactNode | undefined;
  /** Colour of the chips and the focus ring. @default "primary" */
  tone?: Tone | undefined;
  /** Size of the field. @default "md" */
  size?: Size | undefined;
  /** Fills the width of the container. @default false */
  fullWidth?: boolean | undefined;
  /** Tallest the list gets before it scrolls. A number is pixels. */
  menuMaxHeight?: number | string | undefined;
  /** Submits the key of every chosen option under this name. */
  name?: string | undefined;
  /** Replaces the built-in strings, by key. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<MultiComboboxPart> | undefined;
  /** Extra props per inner part. */
  slotProps?: PartSlotProps<MultiComboboxPart> | undefined;
  /** Forwarded to the `<input>`. */
  ref?: Ref<HTMLInputElement> | undefined;
}

export type MultiComboboxProps<T = MultiComboboxOption> = MultiComboboxOwnProps<T> &
  Omit<
    InputHTMLAttributes<HTMLInputElement>,
    keyof MultiComboboxOwnProps<T> | "type" | "role" | "children"
  >;
