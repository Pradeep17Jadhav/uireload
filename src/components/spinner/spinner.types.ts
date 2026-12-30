import type { PartClassNames } from "../../types";
/**
 * Prop types for Spinner.
 *
 * Provenance for this component — the counterpart consulted in each reference
 * library and the symbol behind each non-obvious choice — is recorded in
 * `docs/references.md`. It is not repeated here, because these comments ship as
 * the published `.d.ts`.
 */

import type { UIReloadBaseProps } from "../../types";
import type { Tone } from "../../foundations";

/** Diameter. */
export type SpinnerSize = "sm" | "md" | "lg";

/** What moves while something is loading. */
export type SpinnerVariant =
  | "ring"
  | "comet"
  | "dual-ring"
  | "segments"
  | "orbit"
  | "dots"
  | "bars"
  | "pulse"
  | "ripple"
  | "grid";

/** Inner parts of a spinner, for `classNames`: each takes a class next to the stable `uir-spinner__<part>` one. */
export type SpinnerPart = "root" | "arc" | "track" | "mark";

export interface SpinnerOwnProps {
  /**
   * Diameter.
   *
   * The shared `sm | md | lg` vocabulary, so a spinner beside a control can be asked
   * to match it without counting pixels. A number is a diameter in pixels and a
   * string any CSS length, for the places a design calls for an exact size.
   *
   * @default "md"
   */
  size?: SpinnerSize | number | (string & {}) | undefined;

  /**
   * What moves. `ring`, `comet`, `dual-ring`, `segments` and `orbit` go round, for work in progress. `dots`
   * suits "someone is typing", and `bars` sound or a live feed. `pulse` and `ripple` suit waiting for
   * something, such as a device or a call. `grid` suits data that is being worked on.
   *
   * @default "ring"
   */
  variant?: SpinnerVariant | undefined;

  /**
   * What is loading, for assistive technology.
   *
   * Omit it and the spinner is `aria-hidden`, which is the correct treatment for a
   * decorative one sitting beside text that already says what is happening — a
   * second copy is noise. Supply it and the spinner becomes a labelled
   * `progressbar` in its own right.
   *
   * This is the one decision that is not a matter of taste: an unlabelled
   * `progressbar` is an accessibility failure, so the two states cannot be merged
   * and the prop decides which one you get.
   */
  label?: string | undefined;

  /**
   * Colour.
   *
   * `neutral` for a spinner on a surface where a coloured one would read as a
   * status rather than as activity. `inherit` takes the surrounding text colour,
   * for a spinner inside a filled button.
   *
   * @default "primary"
   */
  tone?: Tone | "inherit" | undefined;

  /**
   * How thick the ring is, relative to its diameter. It also sets the strokes of `segments`, and does nothing
   * for `dots`, `bars`, `pulse` and `grid`.
   *
   * `thin` reads as quieter at small diameters, where a thick ring closes into a
   * solid disc; `thick` reads as more deliberate at large ones. A number is the
   * ring's width in pixels.
   *
   * @default "regular"
   */
  thickness?: "thin" | "regular" | "thick" | number | undefined;

  /** Extra class names per inner part, next to the stable `uir-spinner__<part>` classes. */
  classNames?: PartClassNames<SpinnerPart> | undefined;
}

export interface SpinnerProps extends UIReloadBaseProps<HTMLSpanElement>, SpinnerOwnProps {}
