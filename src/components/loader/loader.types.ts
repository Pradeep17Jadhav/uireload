import type { PartClassNames } from "../../types";
/**
 * Prop types for Loader.
 *
 * Provenance for this component — the counterpart consulted in each reference
 * library and the symbol behind each non-obvious choice — is recorded in
 * `docs/references.md`. It is not repeated here, because these comments ship as
 * the published `.d.ts`.
 */

import type { UIReloadBaseProps } from "../../types";
import type { Tone } from "../../foundations";
import type { Messages } from "../../i18n";

/** Bar height. */
export type LoaderSize = "sm" | "md" | "lg";

/** Inner parts of a loader, for `classNames`: each takes a class next to the stable `uir-loader__<part>` one. */
export type LoaderPart = "root" | "fill" | "track" | "value" | "buffer";

export interface LoaderOwnProps {
  /**
   * How much is done, from 0 to `max`.
   *
   * **Omit it and the loader is indeterminate** — a bar that moves without a known
   * destination. Supply it and the bar becomes a determinate `progressbar` carrying
   * `aria-valuenow`.
   *
   * Omitted rather than defaulted to `0`, because "nothing done yet" and "we do not
   * know" are different facts and a bar pinned at zero tells a screen reader the
   * first one when the truth is the second.
   */
  value?: number | undefined;

  /**
   * The value that means complete.
   *
   * A percentage unless the caller says otherwise, so `value={40}` reads as 40% with
   * no further ceremony.
   *
   * @default 100
   */
  max?: number | undefined;

  /** How much is ready ahead of `value`, on the same scale: the loaded part of a video, or the files that wait. */
  buffer?: number | undefined;

  /**
   * What is loading, for assistive technology.
   *
   * Defaults to the catalogue's "Loading" rather than to nothing, because an
   * unlabelled `progressbar` is an accessibility failure and the common case — a
   * caller who has not thought about it — must not be the broken one.
   */
  label?: string | undefined;

  /**
   * Show the numeric value beside the bar.
   *
   * Off by default because the bar already shows it, and a number repeated in text
   * is a second thing to read that says the same thing. The *accessible* value is
   * always present regardless; this is about sight only.
   *
   * @default false
   */
  showValue?: boolean | undefined;

  /**
   * A description of the current step, in place of the number.
   *
   * Reaches assistive technology as `aria-valuetext` and is rendered in place of the
   * number when `showValue` is on. This is where "Step 2 of 7 — verifying" belongs:
   * a percentage says how much, never what.
   */
  valueLabel?: string | undefined;

  /**
   * Bar height.
   *
   * @default "md"
   */
  size?: LoaderSize | undefined;

  /** Cuts the bar into this many equal parts, for a task with a known number of steps. */
  segments?: number | undefined;

  /** Moving stripes on the filled part, for work that goes on while the number stands still. @default false */
  striped?: boolean | undefined;

  /**
   * Colour.
   *
   * @default "primary"
   */
  tone?: Tone | undefined;

  /** Replaces the built-in strings, for translation. `UIReloadConfigProvider` sets them for the whole app. */
  messages?: Messages | undefined;

  /** Extra class names per inner part, next to the stable `uir-loader__<part>` classes. */
  classNames?: PartClassNames<LoaderPart> | undefined;
}

export interface LoaderProps extends UIReloadBaseProps<HTMLDivElement>, LoaderOwnProps {}
