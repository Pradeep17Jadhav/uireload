/** Meter: where a value lies on a scale that has a start and an end. */

import { forwardRef, type CSSProperties } from "react";
import {
  cx,
  isRenderable,
  useDefaultProps,
  useLocale,
  useSafeId,
  useTranslator,
  formatNumber,
} from "../../internal";
import type { Tone } from "../../foundations";
import type { MeterProps } from "./meter.types";

/** Half a circle in a box of 100 by 56, from one end to the other. */
const ARC = "M8 50A42 42 0 0 1 92 50";
/** Between the parts of a gauge, in hundredths of its length. */
const GAP = 1;

/**
 * Where a value lies on a scale: storage used, a price between its lowest and highest, a score.
 *
 * **Use when** the value is a level that goes up and down between two known ends.
 *
 * **Use instead:** `Loader` or `ProgressRing` for a task that moves to its end, `BreakdownBar` for parts of
 * a whole, `Slider` for a value the user sets.
 *
 * **Note:** `zones` colour parts of the scale. Give them a `label`, or their meaning is in the colour only.
 *
 * @example
 * ```tsx
 * import { Meter } from "uireload/components/meter";
 *
 * <Meter
 *   label="Storage"
 *   value={72}
 *   formatValue={(value) => `${value} GB`}
 *   zones={[
 *     { upTo: 60, tone: "success", label: "Plenty left" },
 *     { upTo: 85, tone: "warning", label: "Filling up" },
 *     { upTo: 100, tone: "danger", label: "Nearly full" },
 *   ]}
 * />;
 * ```
 */
export const Meter = forwardRef<HTMLDivElement, MeterProps>(function Meter(inProps, ref) {
  const {
    value,
    min = 0,
    max = 100,
    label,
    showLabel = true,
    showValue = true,
    formatValue,
    variant = "bar",
    zones,
    tone: toneProp = "primary",
    target,
    targetLabel,
    showRange = false,
    caption,
    size = "md",
    locale: localeProp,
    messages,
    className,
    classNames,
    ...rest
  } = useDefaultProps("Meter", inProps);
  const locale = useLocale(localeProp);
  const t = useTranslator(messages, locale);
  const id = useSafeId("uir-meter");

  const write = (number: number): string => formatValue?.(number) ?? formatNumber(number, locale);
  const held = Number.isFinite(value) ? Math.min(Math.max(value, min), max) : min;
  /** A place on the scale, from 0 to 100. */
  const at = (number: number): number =>
    max > min && !Number.isNaN(number)
      ? ((Math.min(Math.max(number, min), max) - min) / (max - min)) * 100
      : 0;

  const parts = (zones ?? []).map((zone, index, all) => {
    const from = index === 0 ? 0 : at(all[index - 1]?.upTo ?? min);
    const to = index === all.length - 1 ? 100 : at(zone.upTo);
    return { ...zone, from, size: Math.max(0, to - from) };
  });
  const zone = zones?.find(({ upTo }, index) => held <= upTo || index === zones.length - 1);
  const tone: Tone = zone?.tone ?? toneProp;
  const words = [
    write(value),
    zone?.label,
    target === undefined
      ? undefined
      : t("meter.target", { label: targetLabel ?? t("meter.targetName"), value: write(target) }),
  ]
    .filter((text) => text !== undefined && text !== "")
    .join(", ");

  const header = (
    <>
      {showLabel ? (
        <span id={`${id}-label`} className={cx("uir-meter__label", classNames?.label)}>
          {label}
        </span>
      ) : null}
      {showValue ? (
        <span className={cx("uir-meter__value", classNames?.value)} aria-hidden="true">
          {write(value)}
        </span>
      ) : null}
    </>
  );
  const place = (number: number): CSSProperties => ({ insetInlineStart: `${at(number)}%` });
  const isGauge = variant === "gauge";

  return (
    <div
      {...rest}
      ref={ref}
      className={cx("uir-meter", classNames?.root, className)}
      data-variant={variant}
      data-tone={tone}
      data-size={size}
    >
      {!isGauge && (showLabel || showValue) ? (
        <div className={cx("uir-meter__header", classNames?.header)}>{header}</div>
      ) : null}
      <div
        role="meter"
        aria-label={showLabel ? undefined : label}
        aria-labelledby={showLabel ? `${id}-label` : undefined}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={held}
        aria-valuetext={words}
        className={cx("uir-meter__track", classNames?.track)}
        data-zoned={parts.length > 0 ? "" : undefined}
      >
        {isGauge ? (
          <svg
            viewBox="0 0 100 56"
            focusable="false"
            aria-hidden="true"
            className="uir-meter__gauge"
          >
            {parts.length === 0 ? (
              <path className="uir-meter__arc" d={ARC} />
            ) : (
              parts.map((part, index) => (
                <path
                  key={index}
                  className={cx("uir-meter__arc", classNames?.zone)}
                  data-tone={part.tone}
                  pathLength={100}
                  strokeDasharray={`${Math.max(0, part.size - (index < parts.length - 1 ? GAP : 0))} 200`}
                  strokeDashoffset={-part.from}
                  d={ARC}
                />
              ))
            )}
            <path
              className={cx("uir-meter__arc", "uir-meter__arc-value", classNames?.fill)}
              pathLength={100}
              /* A round end would be drawn even where there is nothing. */
              data-empty={at(value) === 0 ? "" : undefined}
              strokeDasharray={`${at(value)} 200`}
              d={ARC}
            />
            {target === undefined ? null : (
              <line
                className={cx("uir-meter__gauge-target", classNames?.target)}
                x1="2"
                x2="14"
                y1="50"
                y2="50"
                transform={`rotate(${at(target) * 1.8} 50 50)`}
              />
            )}
          </svg>
        ) : (
          <>
            {parts.map((part, index) => (
              <span
                key={index}
                className={cx("uir-meter__zone", classNames?.zone)}
                data-tone={part.tone}
                data-last={index === parts.length - 1 ? "" : undefined}
                style={{ insetInlineStart: `${part.from}%`, inlineSize: `${part.size}%` }}
              />
            ))}
            {variant === "bar" ? (
              <span
                className={cx("uir-meter__fill", classNames?.fill)}
                style={{ inlineSize: `${at(value)}%` }}
              />
            ) : (
              <span className={cx("uir-meter__marker", classNames?.marker)} style={place(value)} />
            )}
            {target === undefined ? null : (
              <span className={cx("uir-meter__target", classNames?.target)} style={place(target)} />
            )}
          </>
        )}
      </div>
      {isGauge && (showLabel || showValue) ? (
        <div className={cx("uir-meter__header", classNames?.header)}>{header}</div>
      ) : null}
      {showRange ? (
        <div className={cx("uir-meter__range", classNames?.range)} aria-hidden="true">
          <span>{write(min)}</span>
          <span>{write(max)}</span>
        </div>
      ) : null}
      {isRenderable(caption) ? (
        <div className={cx("uir-meter__caption", classNames?.caption)}>{caption}</div>
      ) : null}
    </div>
  );
});
