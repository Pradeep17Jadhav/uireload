/**
 * Select prop types.
 *
 * The reasoning behind each choice is in `README.md`.
 */

import type { ButtonHTMLAttributes, CSSProperties, ReactNode, Ref } from "react";
import type { Size, Tone, Variant, FieldStatus } from "../../foundations";
import type { PartClassNames, PartSlotProps } from "../../types";
import type { Messages } from "../../i18n";

/**
 * One option.
 *
 * `value` is required and `label` is what the user reads. Collapsing the two, by using the text
 * content as both (`_applySelectionByValue` falls back to matching text content), which means a
 * value can silently change when someone rewords a label — so the two are separate here.
 *
 * Both `children` and a custom-render escape hatch are common on a comparable select;
 * it is accepted here as content rendered *after* the label, and the label is what names the
 * option. An option whose whole content is arbitrary React would need its own item component and
 * its own announcement contract.
 */
export interface SelectOption {
  /** The value submitted with the form and reported by `onChange`. Required and stable. */
  value: string;
  /** What the user reads. */
  label: ReactNode;
  /**
   * Text announced for the option, when `label` is not plain text.
   *
   * Required only when `label` contains elements or images, because the accessible name of an
   * option is derived from its content and arbitrary content often yields nothing useful.
   */
  textValue?: string | undefined;
  /**
   * Not selectable.
   *
   * A disabled option is skipped by every keyboard path — arrows, Home/End and typeahead — which
   * is what makes it usable with a keyboard rather than merely visible.
   */
  disabled?: boolean | undefined;
  /** Leading visual for the option (an icon, an avatar, a swatch). Decorative. */
  icon?: ReactNode | undefined;
  /** Rendered after the label. Decorative by default; see `textValue`. */
  children?: ReactNode | undefined;
}

/**
 * A labelled group of options.
 *
 * Rendered as a `role="group"` with an `aria-label`, which is the APG listbox grouping rather than
 * a nested listbox. The group count that some designs announce ("3 options") is not
 * reproduced here.
 */
export interface SelectOptionGroup {
  /** Renders the options as a group. Discriminates this from a plain option. */
  group: true;
  /** The group's visible heading, and its accessible name. */
  label: ReactNode;
  /** Text announced for the group, when `label` is not plain text. */
  textValue?: string | undefined;
  /** The options in this group. */
  options: readonly SelectOption[];
}

/** Either an option or a group. */
export type SelectItem = SelectOption | SelectOptionGroup;

/**
 * Whether a `Select` item is a group rather than an option. Narrows the type, so `item.options` can be
 * read.
 */
export function isOptionGroup(item: SelectItem): item is SelectOptionGroup {
  return (item as SelectOptionGroup).group === true;
}

/** The parts `classNames` and `slotProps` can address. */
export type SelectPart =
  | "root"
  | "label"
  | "trigger"
  | "value"
  | "helper"
  | "popup"
  | "listbox"
  | "option"
  | "clear"
  | "select-all";

/** Single selection: one value, a string. */
export interface SelectSingleProps {
  /** Allow choosing several values. @default false */
  multiple?: false | undefined;

  /**
   * Controlled selected value. `undefined` means uncontrolled. A value matching no option
   * renders the placeholder.
   */
  value?: string | undefined;

  /** Initial value when uncontrolled. */
  defaultValue?: string | undefined;

  /** Called with the newly selected value. */
  onValueChange?: ((value: string) => void) | undefined;

  /** The old name of `onValueChange`, which still works. @deprecated Use `onValueChange`. */
  onChange?: ((value: string) => void) | undefined;

  /** Custom trigger content for the selected option (`undefined` when nothing is selected). */
  renderValue?: ((option: SelectOption | undefined) => ReactNode) | undefined;
}

/** Multiple selection: an array of values. The list stays open while choosing. */
export interface SelectMultipleProps {
  /** Allow choosing several values. */
  multiple: true;
  /** Controlled selected values. */
  value?: readonly string[] | undefined;
  /** Initial values when uncontrolled. */
  defaultValue?: readonly string[] | undefined;
  /** Called with every selected value. */
  onValueChange?: ((value: string[]) => void) | undefined;
  /** The old name of `onValueChange`, which still works. @deprecated Use `onValueChange`. */
  onChange?: ((value: string[]) => void) | undefined;
  /** Custom trigger content for the selected options, in option order. */
  renderValue?: ((options: SelectOption[]) => ReactNode) | undefined;
}

export interface SelectOwnProps {
  /**
   * Visible label, rendered as a real `<label for>` above the trigger.
   *
   * It is tied to the trigger by `id`. One is generated when you do not pass your own.
   */
  label?: ReactNode | undefined;

  /** The options. Groups may be nested one level deep. */
  options: readonly SelectItem[];

  /** Text shown when no option is selected. Also the accessible name of the listbox. @default "Select an option" */
  placeholder?: string | undefined;

  /** Adds a button that empties the field while something is chosen. Backspace and Delete do the same. @default false */
  clearable?: boolean | undefined;

  /** Shows a spinner in place of the arrow, and "Loading" in the list while there are no options. @default false */
  loading?: boolean | undefined;

  /** With `multiple`, a button above the options that chooses all, or none. Ctrl+A does the same. @default false */
  showSelectAll?: boolean | undefined;

  /**
   * Announced description, wired to `aria-describedby`.
   *
   * The same contract as `Textbox`'s `helperText`: it exists to be announced, not merely rendered.
   */
  helperText?: ReactNode | undefined;

  /**
   * Keep the helper row's height even when there is no `helperText`, so a message
   * appearing on validation does not push the form down.
   *
   * @default false
   */
  reserveHelperSpace?: boolean | undefined;

  /** Size. @default "md" */
  size?: Size | undefined;

  /**
   * Emphasis of the trigger's box, on the shared ladder.
   *
   * @default "outline"
   */
  variant?: Variant | undefined;

  /**
   * Advisory intent of the trigger.
   *
   * @default "neutral"
   */
  tone?: Tone | undefined;

  /**
   * The current value failed validation.
   *
   * Sets `aria-invalid` and paints the trigger in the `danger` role set, whatever `tone` says.
   * Named for `aria-invalid` and `:invalid`, as on `Textbox`.
   *
   * @default false
   */
  invalid?: boolean | undefined;

  /**
   * Something to say about the value that is not an error: `warning`, `success` or `info`. Put the reason in
   * `helperText`. `invalid` goes before it.
   */
  status?: FieldStatus | undefined;

  /** Not actionable. Native `disabled`, so it is out of the tab order and not submitted. @default false */
  disabled?: boolean | undefined;

  /**
   * Rendered with the native `required` attribute, so the browser's own form validation applies.
   *
   * Adds a visually hidden "Required" to the label.
   *
   * @default false
   */
  required?: boolean | undefined;

  /**
   * Puts the label inside the box, where a placeholder would be, and moves it up onto the edge once there
   * is a value or the field is in use. As `Textbox` does with `variant="outlined"`.
   *
   * @default false
   */
  floatingLabel?: boolean | undefined;

  /** Fills the width of the containing block. @default false */
  fullWidth?: boolean | undefined;

  /**
   * **Not implemented. Deliberately absent rather than broken.**
   *
   * A listbox that cannot be dismissed with Escape strands a keyboard user inside it, so Escape is
   * unconditional here and there is no prop to turn it off. Escape closes the
   * drop-down without changing the selection" with no opt-out, and that is the right contract.
   *
   * Escape restores the *highlight* rather than committing it, which is what makes it a dismissal
   * rather than a selection.
   */
  closeOnEscape?: never;

  /**
   * Closes when the user clicks outside.
   *
   * @default true
   */
  closeOnOutsidePress?: boolean | undefined;

  /**
   * Closes when an option is chosen.
   *
   * @default true
   */
  closeOnSelect?: boolean | undefined;

  /**
   * Selects the first option matching what the user types, without opening the list.
   *
   * On by default, because it is the *only* way to change the value from the keyboard without
   * opening the list. The APG listbox pattern makes arrows open the listbox, and this component
   * honours that, so without typeahead a keyboard user could never change a value without seeing
   * and dismissing a popup — which is precisely what a native `<select>` lets them avoid, and the
   * whole reason the `typeahead` behaviour exists in browsers at all.
   *
   * The division of labour is therefore deliberate and worth stating: **typing commits, browsing
   * does not.** Typeahead selects; arrows, `Home` and `End` open the list and move the highlight.
   *
   * @default true
   */
  typeahead?: boolean | undefined;

  /**
   * Milliseconds of inactivity that end a typeahead burst.
   *
   * The delay defaults to 1000ms. Short enough that two
   * separate words do not become one search, long enough that a deliberate two-letter search works.
   *
   * @default 1000
   */
  typeaheadDelay?: number | undefined;

  /**
   * Name submitted with the form.
   *
   * A hidden `<input>` carries it, because the trigger is a `<button>` and a button submits
   * nothing. Without this the value never reaches the server.
   */
  name?: string | undefined;

  /** Rendered inside the trigger, before the value. */
  startAdornment?: ReactNode | undefined;

  /** Rendered inside the trigger, after the value. */
  endAdornment?: ReactNode | undefined;

  /**
   * Maximum height of the open list, as a CSS length or a number of pixels. Longer lists scroll.
   *
   * @default "18rem"
   */
  menuMaxHeight?: string | number | undefined;

  /** Extra class names on the popup surface (shorthand for `classNames.popup`). */
  popupClassName?: string | undefined;

  /** Replaces the built-in strings, for translation. `UIReloadConfigProvider` sets them for the whole app. */
  messages?: Messages | undefined;

  /** Extra class names per part. */
  classNames?: PartClassNames<SelectPart> | undefined;

  /** Native attributes per part. */
  slotProps?: PartSlotProps<SelectPart> | undefined;

  /** Merged onto the component root, never onto the trigger. */
  className?: string | undefined;

  /** Inline styles for the component root. Used sparingly. */
  style?: CSSProperties | undefined;

  /**
   * Forwarded to the trigger `<button>`.
   *
   * Named `ref` because the trigger is the element a consumer focuses imperatively, and there is no
   * proxy element to disambiguate from.
   */
  ref?: Ref<HTMLButtonElement> | undefined;
}

/**
 * Native `HTMLAttributes` are forwarded to the **trigger button**, not to the root, so `name`,
 * `form`, `aria-*` and every `on*` handler behave as they do on a bare `<button>`.
 *
 * `onChange` is excluded because this component redefines it to report a *value* rather than an
 * event — see {@link SelectOwnProps.onChange}. Native change events on the trigger would be
 * meaningless, since a `<button>` fires none.
 */
export type SelectProps = SelectOwnProps &
  (SelectSingleProps | SelectMultipleProps) &
  Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    | keyof SelectOwnProps
    | keyof SelectSingleProps
    | "children"
    | "className"
    | "style"
    | "type"
    | "value"
    | "defaultValue"
  >;
