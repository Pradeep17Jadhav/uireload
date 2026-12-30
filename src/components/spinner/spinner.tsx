/**
 * Spinner.
 *
 * An indeterminate busy indicator: a ring that rotates, for when the work taking
 * longer than a moment is not measurable and reporting a percentage would be a
 * lie.
 *
 * Two states, and which one you get is decided by `label`:
 *
 * - **Decorative** (no `label`): `aria-hidden`. The spinner sits beside text that
 *   already says what is happening, and a second announcement is noise.
 * - **Labelled** (`label` given): `role="progressbar"` with `aria-label`.
 *
 * `role="progressbar"` with no `aria-valuenow` is the indeterminate form of the
 * role, and it is the correct one here. There is deliberately **no** `value` prop:
 * a spinner that takes a percentage is a different component, and having both
 * would mean two ways to say "unknown" that mean different things to assistive
 * technology. For a measurable value use `Loader`, which is the determinate half
 * of the same idea.
 *
 * The rotation is a `transform` on the ring rather than on the element, so it is a
 * compositing change and the spinner costs no layout. The track behind it does not
 * rotate, which is what makes the rotation legible at all — a full circle turning
 * in place is invisible.
 *
 * The ring is drawn with two borders on one box: `currentColor` throughout, so it
 * is correct in every colour scheme and in forced colours with nothing extra to
 * keep in step, and no SVG to import.
 */

import { forwardRef, type CSSProperties } from "react";
import { cx, useDefaultProps } from "../../internal";

import type { SpinnerProps, SpinnerVariant } from "./spinner.types";

/** How many turning arcs a variant has. */
const ARCS: Readonly<Partial<Record<SpinnerVariant, number>>> = {
  ring: 1,
  comet: 1,
  "dual-ring": 2,
};

/** The marks of a variant, and how many steps each of them is behind the first. */
const MARKS: Readonly<Partial<Record<SpinnerVariant, readonly number[]>>> = {
  dots: [0, 1, 2],
  bars: [0, 1, 2],
  segments: [0, 1, 2, 3, 4, 5, 6, 7],
  orbit: [0],
  pulse: [0],
  ripple: [0, 1],
  grid: [0, 1, 2, 1, 2, 3, 2, 3, 4],
};

/**
 * A turning ring for a wait of unknown length.
 *
 * **Use when** a small area or a control is busy.
 *
 * **Use instead:** `Loader` when progress can be measured, `Skeleton` for a first page load, the
 * `loading` prop of `Button` for a busy button.
 *
 * **Note:** Without `label` it is hidden from screen readers, so set one unless text beside it
 * says the same.
 *
 * @example
 * ```tsx
 * import { Spinner } from "uireload/components/spinner";
 *
 * <Spinner label="Loading results" />;
 * ```
 */
export const Spinner = forwardRef<HTMLSpanElement, SpinnerProps>(function Spinner(inProps, ref) {
  const {
    classNames,
    className,
    style,
    size = "md",
    variant = "ring",
    thickness = "regular",
    tone = "primary",
    label,
    ...rest
  } = useDefaultProps("Spinner", inProps);
  /*
   * Trimmed and emptiness-tested, rather than `label === undefined`.
   *
   * An empty string is not "no name given": passing one would produce a `progressbar` whose accessible
   * name is `""`, which is the same unlabelled-progressbar failure this prop exists to prevent, reached by
   * the back door. A caller whose label variable resolved to nothing gets the decorative form, which is
   * the safe reading.
   */
  const namedSize = size === "sm" || size === "md" || size === "lg";
  const namedThickness = typeof thickness === "string";
  const custom: Record<string, string> = {};
  if (!namedSize) custom["--uir-spinner-size"] = typeof size === "number" ? `${size}px` : size;
  if (!namedThickness) custom["--uir-spinner-track-width"] = `${thickness}px`;

  const name = typeof label === "string" ? label.trim() : "";
  const hasName = name !== "";

  return (
    <span
      {...rest}
      ref={ref}
      className={cx("uir-spinner", classNames?.root, className)}
      style={namedSize && namedThickness ? style : { ...custom, ...style }}
      data-size={namedSize ? size : "custom"}
      data-thickness={namedThickness ? thickness : "custom"}
      data-tone={tone}
      data-variant={variant}
      /*
       * The indeterminate form of `progressbar` is the role with no `aria-valuenow`.
       * `aria-valuetext` is left off for the same reason: it would be describing a
       * value that does not exist.
       */
      role={hasName ? "progressbar" : undefined}
      aria-label={hasName ? name : undefined}
      aria-hidden={hasName ? undefined : true}
    >
      {/*
        The track and the arc are two boxes, not one: a single ring cannot show
        rotation, because a circle has no landmarks. The arc is the bordered one and
        is what turns.
      */}
      {variant === "ring" || variant === "orbit" ? (
        <span className={cx("uir-spinner__track", classNames?.["track"])} />
      ) : null}
      {Array.from({ length: ARCS[variant] ?? 0 }, (_, at) => (
        <span key={at} className={cx("uir-spinner__arc", classNames?.["arc"])} />
      ))}
      {(MARKS[variant] ?? []).map((step, at) => (
        <span
          key={at}
          className={cx("uir-spinner__mark", classNames?.["mark"])}
          style={{ "--_at": step } as CSSProperties}
        />
      ))}
    </span>
  );
});
