/**
 * Loader.
 *
 * A progress bar, for when the work *is* measurable. The determinate half of the
 * idea `Spinner` covers the other half of, and the split is the reason neither has a
 * `mode` prop: `Loader` without a `value` is indeterminate, `Spinner` is always
 * indeterminate, and a caller picks the component rather than a flag.
 *
 * The determinate form is a real `progressbar` carrying `aria-valuenow`,
 * `aria-valuemin` and `aria-valuemax`. The indeterminate form is the **same role
 * with those three omitted** — which is the specified way to say "unknown", and the
 * reason `value` is optional rather than defaulting to `0`. A bar pinned at zero
 * tells a screen reader "nothing done yet", which is a different claim from "we do
 * not know", and only one of them is true.
 *
 * `aria-valuetext` carries `valueLabel` when given, so a screen reader hears "Step 2
 * of 7" rather than "20". `showValue` is separate and about sight only: the bar
 * already shows the proportion, so repeating it in text is a second thing to read
 * that says the same thing.
 *
 * The fill's width is a percentage of the track rather than a pixel width, so the
 * same rule serves any `max`, and a consumer who changes it needs no arithmetic.
 */

import { forwardRef, type CSSProperties } from "react";
import { cx, useDefaultProps, useTranslator, formatPercent, useLocale } from "../../internal";

import type { LoaderProps } from "./loader.types";

/**
 * A progress bar.
 *
 * **Use when** the work can be measured: an upload, an import, storage used.
 *
 * **Use instead:** `Spinner` when the length is unknown, `Stepper` for steps the user completes.
 *
 * **Note:** Leave `value` out for a bar with no known end. `0` means "not started".
 *
 * @example
 * ```tsx
 * import { Loader } from "uireload/components/loader";
 *
 * <Loader label="Uploading photos" value={40} showValue />;
 * ```
 */
export const Loader = forwardRef<HTMLDivElement, LoaderProps>(function Loader(inProps, ref) {
  const {
    classNames,
    messages,
    className,
    style,
    value,
    max = 100,
    buffer,
    segments,
    striped = false,
    label,
    showValue = false,
    valueLabel,
    size = "md",
    tone = "primary",
    children,
    ...rest
  } = useDefaultProps("Loader", inProps);
  const t = useTranslator(messages);
  const locale = useLocale(undefined);
  const determinate = value !== undefined;

  /*
   * Clamped here rather than in CSS.
   *
   * A value outside the range is a bug in the caller, and the fix is to keep the
   * *accessible* value honest as well as the drawn one — a `progressbar` reporting
   * 140 out of 100 is wrong in the same way whether or not the bar overflows. `0` is
   * returned for a non-finite value, which is the only safe reading of `NaN`.
   */
  const span = max === 0 ? 0 : max;
  const safe = determinate && Number.isFinite(value) ? Math.min(span, Math.max(0, value)) : 0;
  const percent = span === 0 ? 0 : (safe / span) * 100;

  const name = label ?? t("common.loading");

  return (
    <div
      {...rest}
      ref={ref}
      className={cx("uir-loader", classNames?.root, className)}
      style={style}
      data-size={size}
      data-tone={tone}
      data-determinate={determinate ? "" : undefined}
      data-striped={striped ? "" : undefined}
      data-segmented={segments !== undefined && segments > 1 ? "" : undefined}
      role="progressbar"
      aria-label={name}
      aria-valuenow={determinate ? safe : undefined}
      aria-valuemin={determinate ? 0 : undefined}
      aria-valuemax={determinate ? span : undefined}
      aria-valuetext={valueLabel}
    >
      {/*
        The track and the fill are two elements because the fill has to be *on* the
        track and a pseudo-element cannot be the one carrying the accessible state.
      */}
      <div
        className={cx("uir-loader__track", classNames?.["track"])}
        style={segments === undefined ? undefined : ({ "--_segments": segments } as CSSProperties)}
      >
        {determinate && buffer !== undefined && span > 0 ? (
          <div
            className={cx("uir-loader__buffer", classNames?.["buffer"])}
            style={{ inlineSize: `${Math.min(100, Math.max(0, (buffer / span) * 100))}%` }}
          />
        ) : null}
        <div
          className={cx("uir-loader__fill", classNames?.["fill"])}
          /*
           * A custom property rather than `inlineSize`, so the fill is a percentage
           * of its own track and the same rule serves any `max`. Cast because
           * `CSSProperties` does not admit an unknown key.
           */
          style={
            { "--uir-loader-percent": determinate ? `${percent}%` : undefined } as CSSProperties
          }
        />
      </div>

      {(showValue || valueLabel !== undefined) && (
        <span className={cx("uir-loader__value", classNames?.["value"])}>
          {valueLabel ?? (determinate ? formatPercent(percent, locale) : null)}
        </span>
      )}

      {children}
    </div>
  );
});
