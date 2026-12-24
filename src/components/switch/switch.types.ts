import type { PartClassNames } from "../../types";
/**
 * Switch prop types.
 *
 * The reasoning behind each choice is in `README.md`.
 */

import type { CSSProperties, InputHTMLAttributes, ReactNode, Ref } from "react";
import type { Size, Tone } from "../../foundations";
import type { Messages } from "../../i18n";

/**
 * Props specific to `Switch`. Everything else comes from the native element.
 *
 * Deliberately absent, on purpose:
 *
 * - `color` — `tone` instead; there is no palette to key into.
 * - `icon` / `checkedIcon` — a glyph inside the handle. `role="switch"` with
 *   `aria-checked` already announces the state, so an icon beside it is a second,
 *   contradictory signal. A graphical design puts check/cross icons there for
 *   the same purpose; see the rejected list.
 * - `design` — `Textual` vs `Graphical`. Rejected: the second is a
 *   flourish whose meaning duplicates `aria-checked`, and its text mode truncates at three
 *   characters, which is a documented limitation of that design rather than a design.
 * - `textOn` / `textOff` — see the rejected list. The label is the consumer's.
 * - `edge` — a ripple-layout affordance; this library has no ripples.
 * - `tooltip` — a tooltip on a labelled control is noise. Its own documentation says an
 *   external label reference is always preferable.
 * - `disableRipple`, `disableFocusRipple` — Material machinery; a focus ring is never
 *   optional.
 */
/** Inner parts of a switch, for `classNames`: each takes a class next to the stable `uir-switch__<part>` one. */
export type SwitchPart = "root" | "handle" | "input" | "label" | "track" | "helper";

export interface SwitchOwnProps {
  /**
   * Visible label, rendered as a real `<label for>` beside the control.
   *
   * Required in practice. `role="switch"` with `aria-checked` says what the control *is*
   * but never *what it is for*, so a switch with no name is announced only as "switch,
   * on". A development warning is logged when neither `label` nor an `aria-label` /
   * `aria-labelledby` is present.
   *
   * It is tied to the control by `id`. One is generated when you do not pass your own.
   */
  label?: ReactNode | undefined;

  /** A second line under the label. */
  helperText?: ReactNode | undefined;

  /**
   * Controlled checked state. `undefined` means uncontrolled; see `useControllableState`.
   */
  checked?: boolean | undefined;

  /** Initial state when uncontrolled. @default false */
  defaultChecked?: boolean | undefined;

  /**
   * Called whenever the component intends to change `checked`.
   *
   * Not `onChange`: the native `onChange` is a React event handler and is forwarded
   * untouched, so a component that reported the state through it would break every
   * consumer reading `event.target.checked`. Matches `Textbox`'s `onValueChange` and
   * `ToggleButton`'s `onPressedChange`.
   */
  onCheckedChange?: ((checked: boolean) => void) | undefined;

  /**
   * Not actionable, and out of the tab order. Rendered with the native `disabled`
   * attribute.
   *
   * @default false
   */
  disabled?: boolean | undefined;

  /** Shows a spinner in the handle and holds the switch, while the change is being saved. @default false */
  loading?: boolean | undefined;

  /**
   * **Not implemented. Deliberately absent rather than broken.**
   *
   * A comparable component has it (`readonly`) and pairs it with an effective-read-only state. It is not
   * here because `readonly` has no effect on a checkbox in the HTML spec, so implementing it means
   * refusing a toggle the browser has already performed — and three separate implementations were
   * measured against React 19, all ending with the control visually checked while announcing
   * `aria-checked="false"`.
   *
   * Until then, render a disabled switch, or control `checked` and decline to update it.
   */
  readOnly?: never;

  /**
   * Rendered with the native `required` attribute, so the browser's own form validation
   * applies. Adds a visually hidden "Required" to the label.
   *
   * @default false
   */
  required?: boolean | undefined;

  /**
   * Size.
   *
   * Some libraries ship only `small | medium`; the shared three-tier scale is used here so a switch
   * can line up with an `sm` or `lg` field.
   *
   * @default "md"
   */
  size?: Size | undefined;

  /**
   * The colour of the track when on.
   *
   * There is no `variant` on a switch. The emphasis ladder describes how loud a *command*
   * is, and a switch is a setting rather than an action; a "ghost" switch would be
   * invisible by definition, and a "solid" one is what every switch already is.
   *
   * @default "primary"
   */
  tone?: Tone | undefined;

  /** A small icon in the handle while it is on. */
  checkedIcon?: ReactNode | undefined;

  /** A small icon in the handle while it is off. */
  uncheckedIcon?: ReactNode | undefined;

  /**
   * Puts the label before the control instead of after it.
   *
   * For layouts that read top-to-bottom, where a trailing label looks detached from its
   * switch. It is a logical direction, not a physical one, so it mirrors in RTL.
   *
   * @default "end"
   */
  labelPosition?: "start" | "end" | undefined;

  /** Fills the width, with the switch at one end and the label at the other, as in a list of settings. @default false */
  fullWidth?: boolean | undefined;

  /** Merged onto the component root, never onto the `<input>`. */
  className?: string | undefined;

  /** Replaces the built-in strings, for translation. `UIReloadConfigProvider` sets them for the whole app. */
  messages?: Messages | undefined;

  /** Extra class names per inner part, next to the stable `uir-switch__<part>` classes. */
  classNames?: PartClassNames<SwitchPart> | undefined;

  /** Inline styles for the component root. Used sparingly. */
  style?: CSSProperties | undefined;

  /**
   * Forwarded to the `<input>`.
   *
   * Named `ref` rather than `inputRef` because there is no proxy element to
   * disambiguate from.
   */
  ref?: Ref<HTMLInputElement> | undefined;
}

/**
 * Native `InputHTMLAttributes` are forwarded to the `<input>`, not to the root, so `name`,
 * `form`, `value` and every `on*` handler behave exactly as on a bare checkbox.
 *
 * `className` and `style` are excluded because the library's contract is that they always
 * land on the component root.
 */
export type SwitchProps = SwitchOwnProps &
  Omit<InputHTMLAttributes<HTMLInputElement>, keyof SwitchOwnProps | "className" | "style">;
