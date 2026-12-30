/**
 * ProgressRing: a known amount drawn as a ring.
 *
 * The ring is an SVG circle whose dash is the value, so it is sharp at every size and needs no script
 * to animate.
 */

import { forwardRef } from "react";
import {
  cssLength,
  formatPercent,
  isRenderable,
  partProps,
  useDefaultProps,
  useLocale,
} from "../../internal";
import type { ProgressRingProps } from "./progress-ring.types";

const STROKES = { thin: 6, regular: 10, thick: 16 } as const;
const NAMED = ["sm", "md", "lg"];
/** The part of a gauge that is drawn. The rest is the gap at the bottom. */
const GAUGE = 0.75;

/**
 * A ring that fills as a known value grows.
 *
 * **Use when** a share of a whole is known: a quota, a score, a goal, an upload.
 *
 * **Use instead:** `Spinner` while something loads and there is no value, `Loader` for a bar.
 *
 * **Note:** give it a `label`. A ring alone does not say what it measures.
 *
 * @example
 * ```tsx
 * import { ProgressRing } from "uireload/components/progress-ring";
 *
 * <ProgressRing label="Storage used" value={72} showValue />;
 * ```
 */
export const ProgressRing = forwardRef<HTMLDivElement, ProgressRingProps>(
  function ProgressRing(inProps, ref) {
    const {
      value,
      max = 100,
      label,
      showValue = false,
      valueLabel,
      children,
      size = "md",
      thickness = "regular",
      tone = "primary",
      shape = "ring",
      classNames,
      slotProps,
      className,
      style,
      ...rest
    } = useDefaultProps("ProgressRing", inProps);
    const locale = useLocale(undefined);

    const limit = max > 0 ? max : 100;
    const now = Number.isFinite(value) ? Math.min(Math.max(value, 0), limit) : 0;
    const share = now / limit;
    const text = valueLabel ?? formatPercent(share * 100, locale);

    const named = NAMED.includes(String(size));
    const stroke = STROKES[thickness];
    const circle = { cx: 50, cy: 50, r: 50 - stroke / 2, fill: "none", strokeWidth: stroke };
    const span = shape === "gauge" ? GAUGE : 1;
    const content = isRenderable(children) ? children : showValue ? text : null;

    return (
      <div
        role="progressbar"
        aria-label={label}
        aria-valuetext={valueLabel}
        {...rest}
        {...partProps("root", "uir-progress-ring", classNames, slotProps, className)}
        ref={ref}
        style={{
          ...slotProps?.root?.style,
          ...(named ? undefined : { "--uir-progress-ring-size": cssLength(size) }),
          ...style,
        }}
        aria-valuenow={now}
        aria-valuemin={0}
        aria-valuemax={limit}
        data-size={named ? size : "custom"}
        data-thickness={thickness}
        data-shape={shape}
        data-tone={tone}
      >
        <svg
          {...partProps("ring", "uir-progress-ring__ring", classNames, slotProps)}
          viewBox="0 0 100 100"
          aria-hidden="true"
          focusable="false"
        >
          <circle
            {...partProps("track", "uir-progress-ring__track", classNames, slotProps)}
            {...circle}
            pathLength={1}
            strokeDasharray={`${span} 1`}
          />
          {/* An empty dash still draws its round caps, which would read as a little progress. */}
          {share > 0 ? (
            <circle
              {...partProps("fill", "uir-progress-ring__fill", classNames, slotProps)}
              {...circle}
              pathLength={1}
              strokeDasharray={`${share * span} 1`}
            />
          ) : null}
        </svg>
        {isRenderable(content) ? (
          <div
            {...partProps("content", "uir-progress-ring__content", classNames, slotProps)}
            aria-hidden="true"
          >
            {content}
          </div>
        ) : null}
      </div>
    );
  }
);
