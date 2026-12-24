import type { PartClassNames } from "../../types";
/**
 * Slider prop types.
 *
 * The reconciliation this file's props encode — which reference implementation backed each
 * non-obvious choice — is recorded in `docs/references.md`, which is not published.
 */

import type { CSSProperties, HTMLAttributes, ReactNode, Ref } from "react";
import type { Tone } from "../../foundations";

/** One labelled point on the track, at a value the user can land on. */
export interface SliderMark {
  /** The value this mark sits at. Must be a multiple of `step` or equal to `min`, or it is unreachable. */
  value: number;

  /** What is drawn under the track. */
  label?: ReactNode | undefined;
}

/** Inner parts of a slider, for `classNames`: each takes a class next to the stable `uir-slider__<part>` one. */
export type SliderPart =
  | "root"
  | "header"
  | "helper"
  | "input"
  | "inputs"
  | "label"
  | "labels"
  | "mark"
  | "mark-label"
  | "marks"
  | "rail"
  | "readout"
  | "readout-value"
  | "thumb"
  | "track"
  | "value-label";

/** One number for one thumb, or a list with one number per thumb. */
export type SliderValue = number | readonly number[];

/** What the callbacks get: a number for a slider that was given a number, and otherwise a list. */
export type SliderResult<T extends SliderValue> = T extends number ? number : number[];

export interface SliderOwnProps<T extends SliderValue = readonly number[]> {
  /**
   * Accessible name, required because a slider announces only its current value.
   *
   * A `role="slider"` with no name is announced as "slider, 40 percent" and nothing about what it
   * is measuring. This is the one prop a slider genuinely cannot do without.
   */
  label: string;

  /** Leaves the label out of view, for a slider that the page names already. It is still read out. @default false */
  hideLabel?: boolean | undefined;

  /**
   * Controlled value. `undefined` means uncontrolled; see `useControllableState`.
   *
   * A list has one number per thumb, from low to high, so `[20, 80]` is a range. A plain number is one
   * thumb, and then the callbacks get a plain number too. Numbers out of order or out of range are put
   * right.
   */
  value?: T | undefined;

  /** Initial value when uncontrolled. Same shape and ordering rule as `value`. */
  defaultValue?: T | undefined;

  /**
   * Called on every change, including each step of a drag and each arrow key.
   *
   * Named for what changed rather than after the DOM event, consistent with `Checkbox` and
   * `Switch`.
   */
  onValueChange?: ((value: SliderResult<T>) => void) | undefined;

  /**
   * Called once the change is settled: on pointer release, and on each arrow key press.
   *
   * Both are one "the user has finished deciding" moment. Kept separate from `onValueChange`
   * because a slider that fires only on commit cannot show a live readout, and one that fires only
   * live cannot be submitted — a form needs the committed value.
   */
  onValueCommit?: ((value: SliderResult<T>) => void) | undefined;

  /** Lowest value. @default 0 */
  min?: number | undefined;

  /** Highest value. @default 100 */
  max?: number | undefined;

  /**
   * Granularity.
   *
   * `null` means continuous — the value is whatever the pointer lands on, snapped only to two
   * decimal places so floating-point drift cannot produce `0.30000000000000004`. `0` is rejected at
   * runtime rather than treated as continuous, because a zero step is a slider that cannot move and
   * a continuous one that can: too different to guess at, so it is a bug worth reporting.
   *
   * @default 1
   */
  step?: number | null | undefined;

  /** Least distance between two thumbs, such as one hour between opening and closing. @default 0 */
  minDistance?: number | undefined;

  /**
   * How many thumbs, derived from the length of `value` or `defaultValue`.
   *
   * Not a prop. A separate `thumbs` count that disagrees with the value array is a component with
   * two sources of truth for one fact, and every consumer would have to keep them in step.
   */
  marks?: readonly SliderMark[] | undefined;

  /** Whether the marks are drawn as tick marks only, without labels. @default true */
  showLabels?: boolean | undefined;

  /**
   * Text announced for a value, when a bare number is not what a screen reader should say.
   *
   * Called with the value and the thumb index. Without it the announced value is the raw number, so
   * a price slider announces "40" where "40 dollars" is meant.
   */
  getAriaValueText?: ((value: number, index: number) => string) | undefined;

  /**
   * Show a bubble with the current value while dragging or focused.
   *
   * Deliberately off. A permanently visible value label duplicates what assistive technology
   * already announces and what the `aria-valuenow` attribute already carries, so it is noise for
   * most users. It exists for the case where the value is not otherwise visible — a bare slider in
   * a colour-picker strip, say.
   *
   * @default "off"
   */
  valueLabelDisplay?: "auto" | "on" | "off" | undefined;

  /**
   * Layout direction, which also selects the arrow-key axis.
   *
   * @default "horizontal"
   */
  orientation?: "horizontal" | "vertical" | undefined;

  /**
   * Which part of the track is filled.
   *
   * `normal` fills from the lowest value to the highest, `inverted` fills from the centre outwards
   * — a bipolar control, where the middle is "nothing" and either end is "a lot". Inverted is
   * meaningless for a single thumb, where there is no centre to be symmetrical about, so it falls
   * back to `normal` there rather than rendering a half-filled bar.
   *
   * @default "normal"
   */
  track?: "normal" | "inverted" | undefined;

  /** Not actionable. Native `disabled` on every thumb, so all of them leave the tab order. Read from a `FormField` when unset. @default false */
  disabled?: boolean | undefined;

  /** Advisory intent of the filled track. @default "primary" */
  tone?: Tone | undefined;

  /** Visual size of the track and thumb. @default "md" */
  size?: "sm" | "md" | "lg" | undefined;

  /**
   * Whether to snap to the nearest step while dragging.
   *
   * On, because the pointer cannot be placed at exactly `step * 3` and a slider that reports
   * `37.4821` for a stepped control is reporting noise. Off is for a genuinely continuous control,
   * which is what `step={null}` is for.
   *
   * @default true
   */
  snapToStep?: boolean | undefined;

  /**
   * Hide the numeric readout beside the label.
   *
   * @default false
   */
  hideValueText?: boolean | undefined;

  /** Name submitted with the form. */
  name?: string | undefined;

  /** Announced description, wired to `aria-describedby` when an `id` is present. */
  helperText?: ReactNode | undefined;

  /** Merged onto the component root, never onto a thumb. */
  className?: string | undefined;

  /** Extra class names per inner part, next to the stable `uir-slider__<part>` classes. */
  classNames?: PartClassNames<SliderPart> | undefined;

  /** Inline styles for the component root. Used sparingly. */
  style?: CSSProperties | undefined;

  /**
   * Forwarded to the first thumb's `<input type="range">`.
   *
   * The first rather than the root, because that is the element a consumer focuses and reads state
   * from. A range control's native input is per-thumb, so this is the closest single answer.
   */
  ref?: Ref<HTMLInputElement> | undefined;
}

/**
 * The type is `HTMLAttributes<HTMLDivElement>` rather than `HTMLInputElement`.
 *
 * The root is a wrapper div, and inheriting from the input would let a consumer pass `value` or
 * `checked`-shaped attributes that the component already owns. `value` is in fact omitted below,
 * because ours can be a list and the native one is a single value.
 */
export type SliderProps<T extends SliderValue = readonly number[]> = SliderOwnProps<T> &
  Omit<
    HTMLAttributes<HTMLDivElement>,
    keyof SliderOwnProps | "children" | "value" | "defaultValue"
  >;
