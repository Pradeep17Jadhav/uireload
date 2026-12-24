/**
 * Textbox prop types.
 *
 * The reasoning behind each choice is in `README.md`.
 */

import type { CSSProperties, InputHTMLAttributes, ReactNode, Ref } from "react";
import type { Size, Tone, FieldStatus } from "../../foundations";
import type { PartClassNames, PartSlotProps } from "../../types";
import type { Messages } from "../../i18n";

/**
 * How the field's box is drawn, and whether its label is integrated into it.
 *
 * A field's own ladder rather than the shared `Variant`, because the two axes are not the same question:
 * `Button`'s variant is about visual weight, and a field's is about the box's treatment plus where the
 * label sits.
 */
export type TextboxVariant = "simple" | "outlined" | "filled" | "regular";

/**
 * The elements a `Textbox` can render.
 *
 * A single-line `Textbox` renders `<input>`; a `multiline` one renders `<textarea>`.
 * The forwarded ref is typed as the union because the component decides which one it
 * is, not the consumer.
 */
export type TextboxElement = HTMLInputElement | HTMLTextAreaElement;

/**
 * The input types a text field accepts.
 *
 * The set is a published `InputType` enum
 * (`Text`, `Email`, `Number`,
 * `Password`, `Tel`, `URL`, `Search`), spelled in the lowercase form the HTML attribute
 * requires. `URL` and `Tel` are capitalised in the enum only because it is a TypeScript
 * enum, and comparable libraries document `type` as "a valid HTML5
 * input type", so the native spelling is what belongs in a DOM attribute.
 *
 * Narrowed deliberately, exactly as `ButtonType` is on `Button`. Some libraries leave `type` as
 * `string`; a typo in `type="emmial"` would then be an inert attribute rather than a
 * compile error.
 *
 * The date and time types render the browser's own picker. Their label always floats, because
 * the browser paints a format hint (`dd/mm/yyyy`) in an empty field, which a resting label
 * would sit on top of. For a picker with this library's look, see `DateField`.
 */
export type TextboxType =
  | "text"
  | "email"
  | "number"
  | "password"
  | "search"
  | "tel"
  | "url"
  | "date"
  | "time"
  | "datetime-local"
  | "month"
  | "week"
  | "color";

/** The parts `classNames` and `slotProps` can address. */
export type TextboxPart =
  | "root"
  | "label"
  | "control"
  | "input"
  | "helper"
  | "count"
  | "startAdornment"
  | "endAdornment"
  | "clear";

/**
 * Props specific to `Textbox`. Everything else comes from the native element.
 *
 * Deliberately absent, on purpose:
 *
 * - `color` / `error` — `tone` and `invalid` instead.
 * - `sx`, `slots`, `classes`, `inputComponent`, `renderSuffix` — theme and override
 *   machinery this library deliberately rejects. Per-part classes
 *   and attributes are `classNames` and `slotProps`.
 * - `margin: 'dense' | 'none'` — density is `[data-uir-density]` in this
 *   library, not a per-field prop.
 * - `showClearIcon` — a clear button is an interactive child, and needs the
 *   `Button` this library already has. Recorded as a gap rather than reinvented here.
 * - `accessibleName` / `accessibleNameRef` — a real `<label for>` is strictly
 *   better than an ARIA name override: it also gives a visible, clickable target.
 *   `aria-label` and `aria-labelledby` are forwarded natively when they are the right
 *   tool.
 */
export interface TextboxOwnProps {
  /**
   * Visible label, rendered as a real `<label for>`.
   *
   * Exactly one label element is rendered for every variant. Under `simple` it sits
   * above the field; under the other three it is rendered *inside* `.uir-textbox__control`
   * and floats over the top edge when the field is focused or populated.
   *
   * It remains a real `<label for>` in all four cases, so it is still a click target
   * and still the accessible name. The floating presentation is CSS only — there is no
   * second element and no `::before`/`::after` standing in for one.
   *
   * It is tied to the control by `id`. One is generated when you do not pass your own.
   *
   * Not a `<legend>`: that belongs to a `fieldset`, and this is a single control.
   */
  label?: ReactNode | undefined;

  /**
   * Text below the field: a hint, a format note, or the validation message.
   *
   * Automatically announced through `aria-describedby`. A
   * consumer who passes their own `aria-describedby` keeps it; the two are not merged,
   * because guessing how to interleave two independent description lists is a worse
   * outcome than one predictable rule.
   *
   * This is the `valueStateMessage` slot of one design and `helperText` of another, and it is the only
   * non-colour signal the invalid state has. Pair it with `invalid`.
   */
  helperText?: ReactNode | undefined;

  /**
   * Counts the letters, under the field at its end: "42 / 200" with a `maxLength`, and "42" without one.
   * What is left is read out near the end.
   *
   * @default false
   */
  showCount?: boolean | undefined;

  /** Adds a button that empties the field while it has text. @default false */
  clearable?: boolean | undefined;

  /**
   * Lets people type past `maxLength`, and turns the count red. For text that is pasted and then cut down,
   * where the browser would silently drop the rest. Check the length before you send it.
   *
   * @default false
   */
  allowOver?: boolean | undefined;

  /** Counts something else, such as words: `(text) => text.split(/\s+/).filter(Boolean).length`. Use it with `allowOver`. */
  getCount?: ((value: string) => number) | undefined;

  /**
   * The field's current value failed validation.
   *
   * Sets `aria-invalid` and repaints the control in the `danger` role set, whatever
   * `tone` says. Validation and intent are separate decisions: `tone="success"`
   * describes an advisory state, and an advisory state that has been overridden by a
   * server-side error must not still read as a confirmation.
   *
   * Named for `aria-invalid` and the CSS `:invalid` pseudo-class rather than a boolean
   * `error`, so the prop, the attribute and the pseudo-class all say the same thing.
   *
   * @default false
   */
  invalid?: boolean | undefined;

  /**
   * Something to say about the value that is not an error: `warning`, `success` or `info`. Put the reason in
   * `helperText`. `invalid` goes before it.
   */
  status?: FieldStatus | undefined;

  /**
   * Size.
   *
   * @default "md"
   */
  size?: Size | undefined;

  /**
   * Emphasis of the control's box, and where its label lives.
   *
   * Four values, and the axis they describe is a field's own rather than the shared button ladder.
   * `Button` asks how much visual weight a control carries; a field asks how its box is drawn *and*
   * whether its label sits inside it. Those are different questions, so this is `TextboxVariant`
   * rather than the shared `Variant`.
   *
   * - `simple` — bordered box, label above it. The straightforward field.
   * - `outlined` — bordered box, label integrated, floating over the top edge.
   * - `filled` — filled surface, no box border, label integrated at the top edge.
   * - `regular` — underline only, label integrated. The lightest field.
   *
   * `ghost`, `outline` and `solid` were the previous values. `outline` became `simple`. `ghost` and
   * `solid` are deliberately not retained as aliases: a deprecated name that still renders is a second
   * thing to keep in step, with nobody to thank for it.
   *
   * @default "simple"
   */
  variant?: TextboxVariant | undefined;

  /**
   * Advisory intent, orthogonal to `variant`. `invalid` overrides it.
   *
   * @default "neutral"
   */
  tone?: Tone | undefined;

  /**
   * Not actionable. Rendered with the native `disabled` attribute, so it is out of the
   * tab order and omitted from form submission, and styled with `opacity` so a tooltip
   * can still explain why.
   *
   * @default false
   */
  disabled?: boolean | undefined;

  /**
   * Focusable and selectable, but not editable. Rendered with the native `readonly`
   * attribute: unlike `disabled`, a read-only field is still submitted with the form and
   * is still announced as a field.
   *
   * @default false
   */
  readOnly?: boolean | undefined;

  /**
   * Rendered with the native `required` attribute, so the browser's own validation and
   * `:user-invalid` styling work.
   *
   * Adds a visually hidden "Required" from the i18n catalog to the label. The asterisk
   * beside it is `aria-hidden`, so a screen reader hears the word rather than the symbol.
   *
   * @default false
   */
  required?: boolean | undefined;

  /** Fills the width of the containing block. @default false */
  fullWidth?: boolean | undefined;

  /**
   * Renders a `<textarea>` instead of an `<input>`.
   *
   * `type` does not apply and is dropped rather than silently forwarded, because a
   * `type` on a `<textarea>` is not a valid attribute.
   *
   * @default false
   */
  multiline?: boolean | undefined;

  /**
   * Visible rows, when `multiline`. A fixed height; see `minRows` / `maxRows` to grow.
   */
  rows?: number | undefined;

  /**
   * Grow with the content from this many rows, when `multiline`. Setting either `minRows`
   * or `maxRows` turns auto-sizing on.
   */
  minRows?: number | undefined;

  /** Stop growing at this many rows and scroll instead, when `multiline`. */
  maxRows?: number | undefined;

  /**
   * Keep the helper row's height even when there is no `helperText`, so a message
   * appearing on validation does not push the form down.
   *
   * @default false
   */
  reserveHelperSpace?: boolean | undefined;

  /**
   * Interactive content after the text entry area: a clear button, a show-password toggle.
   * Unlike `endAdornment` it is *not* hidden from assistive technology, so it must carry its
   * own accessible name (an `IconButton` with `aria-label`).
   */
  endAction?: ReactNode | undefined;

  /** Interactive content before the text entry area. Same rules as {@link endAction}. */
  startAction?: ReactNode | undefined;

  /** Replaces the built-in strings, for translation. `UIReloadConfigProvider` sets them for the whole app. */
  messages?: Messages | undefined;

  /** Extra class names per part. */
  classNames?: PartClassNames<TextboxPart> | undefined;

  /**
   * Native attributes per part. `slotProps.input` lands on the `<input>`/`<textarea>`, under
   * the props passed to the Textbox itself.
   */
  slotProps?: PartSlotProps<TextboxPart> | undefined;

  /**
   * Content placed before the text entry area.
   *
   * Rendered as a non-interactive, `aria-hidden` slot, so an icon or a unit cannot
   * steal a keystroke or add to the field's accessible name. Anything that *is*
   * interactive belongs in `startAction` / `endAction`.
   */
  startAdornment?: ReactNode | undefined;

  /**
   * Content placed after the text entry area. Same rules as {@link startAdornment}.
   */
  endAdornment?: ReactNode | undefined;

  /**
   * Controlled value. `undefined` means uncontrolled; see `useControllableState`.
   *
   * Narrows the native `value` from `string | number | readonly string[]` to `string`,
   * which is what a text field can actually hold.
   */
  value?: string | undefined;

  /** Initial value when uncontrolled. */
  defaultValue?: string | undefined;

  /**
   * Called with the new value on every keystroke.
   *
   * Not `onChange`: the native `onChange` is a React event handler and is forwarded
   * untouched, so a component that reported the value through it would break every
   * consumer reading `event.target.value`. This follows `ToggleButton`'s `onPressedChange`.
   */
  onValueChange?: ((value: string) => void) | undefined;

  /**
   * Native input type. Ignored when `multiline`.
   *
   * @default "text"
   */
  type?: TextboxType | undefined;

  /** Merged onto the component root, never onto the `<input>`. */
  className?: string | undefined;

  /** Inline styles for the component root. Used sparingly. */
  style?: CSSProperties | undefined;

  /**
   * Forwarded to the `<input>`, or to the `<textarea>` when `multiline`.
   *
   * Documented as the union {@link TextboxElement} because the component picks the
   * element, and a consumer who needs the concrete type narrows it themselves.
   */
  ref?: Ref<TextboxElement> | undefined;
}

/**
 * Native `InputHTMLAttributes` are forwarded to the text entry element, not to the
 * root, so `name`, `form`, `placeholder`, `autoComplete`, `maxLength`, `inputMode` and
 * every `on*` handler behave exactly as they do on a bare `<input>`.
 *
 * `className` and `style` are excluded because the library's contract is that they
 * always land on the component root.
 *
 * Known narrowing, recorded rather than hidden: in `multiline` mode the textarea
 * receives the subset of these it supports, and the numeric-input attributes `min`,
 * `max` and `step` are accepted by the type but have no effect on a textarea.
 */
export type TextboxProps = TextboxOwnProps &
  Omit<InputHTMLAttributes<TextboxElement>, keyof TextboxOwnProps | "className" | "style">;
