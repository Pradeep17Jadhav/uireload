import type { InputHTMLAttributes, ReactNode, Ref } from "react";
import type { Messages } from "../../i18n";
import type { Size, Tone, FieldStatus } from "../../foundations";
import type { PartClassNames } from "../../types";

/** Inner parts of a search field, for `classNames`. */
export type SearchFieldPart =
  | "root"
  | "label"
  | "control"
  | "input"
  | "helper"
  | "icon"
  | "actions"
  | "clear"
  | "shortcut"
  | "submit";

export interface SearchFieldOwnProps {
  /** The search text, when controlled. */
  value?: string | undefined;
  /** The search text to start with, when uncontrolled. */
  defaultValue?: string | undefined;
  /** Called with the text on every change. */
  onValueChange?: ((value: string) => void) | undefined;
  /**
   * Called with the text when the user asks for results: on Enter, on the search button, when the
   * field is cleared, and after `searchDelay`.
   */
  onSearch?: ((value: string) => void) | undefined;
  /** Milliseconds after the last keystroke before `onSearch` runs by itself. Off when left out. */
  searchDelay?: number | undefined;
  /** Called after the clear button or Escape empties the field. */
  onClear?: (() => void) | undefined;
  /** Shows a clear button while there is text. Escape clears too. @default true */
  clearable?: boolean | undefined;
  /** Shows a spinner in place of the search icon and says that results are loading. @default false */
  loading?: boolean | undefined;
  /** Replaces the search icon. `false` for none. */
  icon?: ReactNode | undefined;
  /** Shows a search button. `true` for an icon, or the text to put on it. @default false */
  submitButton?: ReactNode | undefined;
  /**
   * A key that moves the focus here from anywhere on the page, such as `"/"` or `"mod+k"`, where `mod`
   * is Command on a Mac and Control elsewhere. Shown in the empty field.
   */
  shortcut?: string | undefined;
  /** Extra controls at the end of the field, such as a filter `IconButton`. */
  endAction?: ReactNode | undefined;
  /** Visible label. Without one the field is named "Search". */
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
  /** Corner style of the field. @default "rounded" */
  shape?: "rounded" | "pill" | undefined;
  /** `outline` has a border and `soft` a tinted surface. `filled` is the older name of `soft`. @default "outline" */
  variant?: "outline" | "soft" | "filled" | undefined;
  /** Colour of the focus ring and the search button. @default "primary" */
  tone?: Tone | undefined;
  /** Size of the field. @default "md" */
  size?: Size | undefined;
  /** Fills the width of the container. @default false */
  fullWidth?: boolean | undefined;
  /** Replaces the built-in strings, by key. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<SearchFieldPart> | undefined;
  /** Forwarded to the `<input>`. */
  ref?: Ref<HTMLInputElement> | undefined;
}

export type SearchFieldProps = SearchFieldOwnProps &
  Omit<InputHTMLAttributes<HTMLInputElement>, keyof SearchFieldOwnProps | "type" | "children">;
