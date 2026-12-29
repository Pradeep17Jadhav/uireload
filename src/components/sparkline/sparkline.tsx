/**
 * Sparkline: the shape of a few values, as small as a word.
 *
 * An SVG stretched over the box, so nothing is measured and a server can draw it. Dots and the words beside
 * the pointer are elements over it, because stretching would flatten them.
 */

import { forwardRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import {
  composeHandlers,
  cssLength,
  cx,
  useDefaultProps,
  useLocale,
  useSafeId,
  useTranslator,
  hasModifier,
  formatNumber,
} from "../../internal";
import type { Tone } from "../../foundations";
import { linePath, runsOf } from "../../internal/line-path";
import type { SparklineProps } from "./sparkline.types";

/**
 * A tiny line of values that shows which way things are going.
 *
 * **Use when** a number in a card or a table row needs its recent past beside it.
 *
 * **Use instead:** `ProgressRing` or `BreakdownBar` for parts of a whole. For axes, several lines or
 * exact reading, use `LineChart` or `BarChart`.
 *
 * **Note:** it has no scale, so write the number that matters beside it. Give a `label`: a screen reader
 * hears it with the first, last, lowest and highest value.
 *
 * @example
 * ```tsx
 * import { Sparkline } from "uireload/components/sparkline";
 *
 * <Sparkline label="Orders" values={[12, 18, 14, 22, 27, 31]} type="area" tone="trend" dots="last" />;
 * ```
 */
export const Sparkline = forwardRef<HTMLSpanElement, SparklineProps>(
  function Sparkline(inProps, ref) {
    const {
      values,
      label,
      type = "line",
      curve = "smooth",
      tone: toneProp = "primary",
      lowerIsBetter = false,
      width = 96,
      height = 28,
      fullWidth = false,
      strokeWidth = 2,
      min,
      max,
      baseline,
      dots = "none",
      showValue = false,
      interactive = false,
      formatValue,
      animate = true,
      locale: localeProp,
      messages,
      className,
      classNames,
      style,
      onKeyDown,
      onBlur,
      onPointerMove,
      onPointerLeave,
      ...rest
    } = useDefaultProps("Sparkline", inProps);
    const locale = useLocale(localeProp);
    const t = useTranslator(messages, locale);
    const gradient = useSafeId("uir-spark");
    const [at, setAt] = useState<number | null>(null);

    const points = values.map((entry) =>
      typeof entry === "number" || entry === null ? { value: entry } : entry
    ) as { value: number | null; label?: string | undefined }[];
    const known = points.flatMap(({ value }, index) =>
      value === null || !Number.isFinite(value) ? [] : [{ value, index }]
    );
    const write = (value: number): string => formatValue?.(value) ?? formatNumber(value, locale);

    const first = known[0];
    const last = known.at(-1);
    let lowest = first;
    let highest = first;
    for (const entry of known) {
      if (lowest === undefined || entry.value < lowest.value) lowest = entry;
      if (highest === undefined || entry.value > highest.value) highest = entry;
    }

    const bars = type === "bar";
    const inScale = baseline === undefined ? [] : [baseline];
    const bottom = min ?? Math.min(...(bars ? [0] : []), ...inScale, lowest?.value ?? 0);
    const top = max ?? Math.max(...(bars ? [0] : []), ...inScale, highest?.value ?? 0);
    /* All the same: a line in the middle, and full bars. */
    const flat = top === bottom;
    const yOf = (value: number): number =>
      flat
        ? bars
          ? 0
          : 50
        : 100 - ((Math.min(Math.max(value, bottom), top) - bottom) / (top - bottom)) * 100;
    const slot = 100 / Math.max(points.length, 1);
    const xOf = (index: number): number =>
      bars ? slot * (index + 0.5) : points.length < 2 ? 50 : (index / (points.length - 1)) * 100;

    const change = first === undefined || last === undefined ? 0 : last.value - first.value;
    const tone: Tone =
      toneProp !== "trend"
        ? toneProp
        : change === 0
          ? "neutral"
          : change > 0 !== lowerIsBetter
            ? "success"
            : "danger";

    const places = points.map(({ value }, index) =>
      value === null || !Number.isFinite(value) ? null : { x: xOf(index), y: yOf(value) }
    );
    const runs = bars ? [] : runsOf(places);
    const floor = yOf(Math.min(Math.max(0, bottom), top));

    const dotted = new Set(
      dots === "all"
        ? known.map((entry) => entry.index)
        : dots === "extremes"
          ? [lowest?.index, highest?.index]
          : dots === "last"
            ? [last?.index]
            : []
    );

    const summary =
      first === undefined || last === undefined || lowest === undefined || highest === undefined
        ? t("sparkline.empty")
        : t("sparkline.summary", {
            first: write(first.value),
            last: write(last.value),
            lowest: write(lowest.value),
            highest: write(highest.value),
          });
    const name = label === undefined ? summary : `${label}: ${summary}`;

    const step = (by: number): void => {
      if (known.length === 0) return;
      const now = known.findIndex((entry) => entry.index === at);
      const next = now === -1 ? known.length - 1 : now + by;
      setAt(known[Math.min(Math.max(next, 0), known.length - 1)]?.index ?? null);
    };
    const keys = (event: KeyboardEvent<HTMLSpanElement>): void => {
      /* The line runs from left to right in every language, and so do the arrows. */
      if (hasModifier(event)) return;
      if (event.key === "ArrowLeft") step(-1);
      else if (event.key === "ArrowRight") step(1);
      else if (event.key === "Home") setAt(first?.index ?? null);
      else if (event.key === "End") setAt(last?.index ?? null);
      else if (event.key === "Escape" && at !== null) setAt(null);
      else return;
      event.preventDefault();
    };

    const spot = interactive && at !== null ? points[at] : undefined;
    const spotPlace = at === null ? null : (places[at] ?? null);
    const spotText =
      spot === undefined || spot.value === null
        ? ""
        : spot.label === undefined
          ? write(spot.value)
          : `${spot.label}: ${write(spot.value)}`;
    const size: CSSProperties = {
      inlineSize: fullWidth ? "100%" : cssLength(width),
      blockSize: cssLength(height),
    };

    return (
      <span
        {...rest}
        ref={ref}
        className={cx("uir-sparkline", classNames?.root, className)}
        style={style}
        data-tone={tone}
        data-type={type}
        data-animate={animate ? "" : undefined}
        data-full-width={fullWidth ? "" : undefined}
        role={interactive ? "group" : undefined}
        aria-label={interactive ? (rest["aria-label"] ?? name) : undefined}
        tabIndex={interactive ? 0 : undefined}
        onKeyDown={interactive ? composeHandlers(keys, onKeyDown) : onKeyDown}
        onBlur={composeHandlers(() => setAt(null), onBlur)}
      >
        <span
          className={cx("uir-sparkline__plot", classNames?.plot)}
          style={{ ...size, ["--_stroke" as string]: `${strokeWidth}px` }}
          onPointerMove={
            interactive
              ? composeHandlers((event) => {
                  const box = event.currentTarget.getBoundingClientRect();
                  const x = ((event.clientX - box.left) / (box.width || 1)) * 100;
                  let near: number | null = null;
                  for (const { index } of known) {
                    if (near === null || Math.abs(xOf(index) - x) < Math.abs(xOf(near) - x))
                      near = index;
                  }
                  setAt(near);
                }, onPointerMove)
              : onPointerMove
          }
          onPointerLeave={composeHandlers(() => setAt(null), onPointerLeave)}
        >
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            focusable="false"
            className="uir-sparkline__svg"
            {...(interactive
              ? { "aria-hidden": true }
              : { role: "img", "aria-label": rest["aria-label"] ?? name })}
          >
            {type === "area" ? (
              <defs>
                <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" className="uir-sparkline__from" />
                  <stop offset="1" className="uir-sparkline__to" />
                </linearGradient>
              </defs>
            ) : null}
            {bars
              ? places.map((place, index) =>
                  place === null ? null : (
                    <rect
                      key={index}
                      className={cx("uir-sparkline__bar", classNames?.bar)}
                      data-last={index === last?.index ? "" : undefined}
                      data-active={index === at && interactive ? "" : undefined}
                      x={slot * (index + 0.12)}
                      width={slot * 0.76}
                      /* Never quite nothing, so that a zero can be told from a gap. */
                      y={Math.min(place.y, floor, 97)}
                      height={Math.max(Math.abs(floor - place.y), 3)}
                    />
                  )
                )
              : runs.map((run, index) => (
                  <g key={index}>
                    {type === "area" ? (
                      <path
                        className={cx("uir-sparkline__area", classNames?.area)}
                        fill={`url(#${gradient})`}
                        d={`${linePath(run, curve)}V100H${run[0]?.x ?? 0}Z`}
                      />
                    ) : null}
                    <path
                      className={cx("uir-sparkline__line", classNames?.line)}
                      vectorEffect="non-scaling-stroke"
                      d={linePath(run, curve)}
                    />
                  </g>
                ))}
            {baseline === undefined ? null : (
              <line
                className={cx("uir-sparkline__baseline", classNames?.baseline)}
                vectorEffect="non-scaling-stroke"
                x1="0"
                x2="100"
                y1={yOf(baseline)}
                y2={yOf(baseline)}
              />
            )}
          </svg>
          {bars
            ? null
            : places.map((place, index) =>
                place === null || !(dotted.has(index) || (interactive && index === at)) ? null : (
                  <span
                    key={index}
                    className={cx("uir-sparkline__dot", classNames?.dot)}
                    data-active={interactive && index === at ? "" : undefined}
                    data-extreme={
                      dots === "extremes" ? (index === highest?.index ? "high" : "low") : undefined
                    }
                    style={{ insetInlineStart: `${place.x}%`, insetBlockStart: `${place.y}%` }}
                  />
                )
              )}
          {spotText === "" || spotPlace === null ? null : (
            <span
              className={cx("uir-sparkline__tooltip", classNames?.tooltip)}
              aria-hidden="true"
              data-side={spotPlace.x < 25 ? "start" : spotPlace.x > 75 ? "end" : undefined}
              style={{ insetInlineStart: `${spotPlace.x}%` }}
            >
              {spotText}
            </span>
          )}
        </span>
        {showValue === false ? null : (
          <span className={cx("uir-sparkline__value", classNames?.value)}>
            {typeof showValue === "function"
              ? showValue(last?.value ?? null)
              : last === undefined
                ? null
                : write(last.value)}
          </span>
        )}
        {interactive ? (
          <span className="uir-visually-hidden" aria-live="polite">
            {spotText}
          </span>
        ) : null}
      </span>
    );
  }
);
