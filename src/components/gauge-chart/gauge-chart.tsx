/** GaugeChart: a dial with a needle. */

import { forwardRef } from "react";
import {
  cssLength,
  cx,
  isRenderable,
  useDefaultProps,
  useLocale,
  useTranslator,
} from "../../internal";
import { numberWriter } from "../../internal/chart-frame";
import { ChartTable } from "../../internal/chart-table";
import { fitScale } from "../../internal/chart-scale";
import type { GaugeChartProps } from "./gauge-chart.types";

/** How far the dial goes round, in degrees. It is open at the bottom. */
const SWEEP = 240;
/** The height of the drawing. It is 100 wide, with the middle at 50, 50. */
const HEIGHT = 80;
const RADIUS = 44;
/** Between two parts of the scale, in hundredths of its length. */
const GAP = 0.8;

/** A place at a share of the scale, from 0 to 100, and this far from the middle. */
const place = (at: number, radius: number): readonly [number, number] => {
  const angle = ((at / 100) * SWEEP - SWEEP / 2) * (Math.PI / 180);
  return [50 + radius * Math.sin(angle), 50 - radius * Math.cos(angle)];
};

const arc = (from: number, to: number): string => {
  const [x1, y1] = place(from, RADIUS);
  const [x2, y2] = place(to, RADIUS);
  const isLarge = ((to - from) / 100) * SWEEP > 180 ? 1 : 0;
  return `M${x1.toFixed(3)} ${y1.toFixed(3)}A${RADIUS} ${RADIUS} 0 ${isLarge} 1 ${x2.toFixed(3)} ${y2.toFixed(3)}`;
};

/**
 * A dial with a needle that shows one value on its scale.
 *
 * **Use when** one value is the main thing on a page and what matters is the part of the scale it is in: a score,
 * a load, a risk.
 *
 * **Use instead:** `Meter` in a list or a card, or for more than two values. It takes less room and is read
 * faster.
 *
 * **Note:** give the `zones` a `label`, or their meaning is in the colour only.
 *
 * @example
 * ```tsx
 * import { GaugeChart } from "uireload/components/gauge-chart";
 *
 * <GaugeChart
 *   label="Discipline"
 *   value={72}
 *   zones={[
 *     { upTo: 40, tone: "danger", label: "Weak" },
 *     { upTo: 70, tone: "warning", label: "Fair" },
 *     { upTo: 100, tone: "success", label: "Strong" },
 *   ]}
 * />;
 * ```
 */
export const GaugeChart = forwardRef<HTMLDivElement, GaugeChartProps>(
  function GaugeChart(inProps, ref) {
    const {
      value,
      min = 0,
      max = 100,
      label,
      showLabel = true,
      formatValue,
      zones = [],
      tone = "primary",
      target,
      targetLabel,
      showTicks = true,
      size = 240,
      caption,
      dataTable,
      animate = true,
      locale: localeProp,
      messages,
      className,
      classNames,
      ...rest
    } = useDefaultProps("GaugeChart", inProps);
    const locale = useLocale(localeProp);
    const t = useTranslator(messages, locale);
    const scale = fitScale([], { min, max, count: 5 });
    const number = numberWriter(locale, Math.max(Math.abs(min), Math.abs(max)));
    const write = (amount: number, where: "axis" | "value"): string =>
      formatValue?.(amount, where) ?? number(amount, where);
    const held = Number.isFinite(value) ? Math.min(Math.max(value, min), max) : min;
    const at = scale.at(held);

    const parts = zones.map((zone, index) => ({
      ...zone,
      from: index === 0 ? 0 : scale.at(zones[index - 1]?.upTo ?? min),
      to: index === zones.length - 1 ? 100 : scale.at(zone.upTo),
    }));
    const zone = zones.find(({ upTo }, index) => held <= upTo || index === zones.length - 1);
    const words = [
      write(value, "value"),
      zone?.label,
      target === undefined
        ? undefined
        : t("meter.target", {
            label: targetLabel ?? t("meter.targetName"),
            value: write(target, "value"),
          }),
    ]
      .filter(Boolean)
      .join(", ");
    const [outX, outY] = target === undefined ? [0, 0] : place(scale.at(target), RADIUS + 5);
    const [inX, inY] = target === undefined ? [0, 0] : place(scale.at(target), RADIUS - 5);

    return (
      <div
        {...rest}
        ref={ref}
        className={cx("uir-chart", "uir-gauge-chart", classNames?.root, className)}
        data-animate={animate ? "" : undefined}
        style={{ inlineSize: cssLength(size), ...rest.style }}
      >
        <div
          role="meter"
          aria-label={label}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={held}
          aria-valuetext={words}
          className={cx("uir-gauge-chart__dial", classNames?.dial)}
        >
          <svg
            viewBox={`0 0 100 ${HEIGHT}`}
            className="uir-gauge-chart__svg"
            focusable="false"
            aria-hidden="true"
          >
            {parts.length === 0 ? (
              <>
                <path className="uir-gauge-chart__track" d={arc(0, 100)} />
                {at > 0 ? (
                  <path
                    className={cx("uir-gauge-chart__fill", classNames?.fill)}
                    data-tone={tone}
                    d={arc(0, at)}
                  />
                ) : null}
              </>
            ) : (
              parts.map((part, index) =>
                part.to - part.from > GAP ? (
                  <path
                    key={index}
                    className={cx("uir-gauge-chart__zone", classNames?.zone)}
                    data-tone={part.tone}
                    data-active={zones[index] === zone ? "" : undefined}
                    d={arc(part.from, part.to - (index === parts.length - 1 ? 0 : GAP))}
                  />
                ) : null
              )
            )}
            {target === undefined ? null : (
              <line
                className={cx("uir-gauge-chart__target", classNames?.target)}
                x1={outX}
                y1={outY}
                x2={inX}
                y2={inY}
              />
            )}
            <g
              className={cx("uir-gauge-chart__needle", classNames?.needle)}
              style={{ transform: `rotate(${((at / 100) * SWEEP - SWEEP / 2).toFixed(2)}deg)` }}
            >
              <path d="M48.4 50L49.6 21a.4 .4 0 0 1 .8 0L51.6 50Z" />
            </g>
            <circle className="uir-gauge-chart__hub" cx="50" cy="50" r="3.4" />
          </svg>
          {showTicks
            ? scale.ticks.map((tick) => {
                const [x, y] = place(scale.at(tick), RADIUS - 11);
                return (
                  <span
                    key={tick}
                    className={cx("uir-gauge-chart__tick", classNames?.tick)}
                    style={{ insetInlineStart: `${x}%`, insetBlockStart: `${(y / HEIGHT) * 100}%` }}
                    aria-hidden="true"
                  >
                    {write(tick, "axis")}
                  </span>
                );
              })
            : null}
          <span className={cx("uir-gauge-chart__value", classNames?.value)} aria-hidden="true">
            {write(value, "value")}
          </span>
        </div>
        {showLabel ? (
          <span className={cx("uir-gauge-chart__label", classNames?.label)} aria-hidden="true">
            {label}
          </span>
        ) : null}
        {isRenderable(caption) ? (
          <div className={cx("uir-gauge-chart__caption", classNames?.caption)}>{caption}</div>
        ) : null}
        {dataTable ? (
          <ChartTable
            show={dataTable}
            label={label}
            rows={[
              [t("chart.value"), write(value, "value")],
              ...(target === undefined
                ? []
                : [[targetLabel ?? t("meter.targetName"), write(target, "value")]]),
              ...zones.flatMap(({ label: name, upTo }, index) =>
                name === undefined
                  ? []
                  : [
                      [
                        name,
                        `${write(zones[index - 1]?.upTo ?? min, "value")} – ${write(index === zones.length - 1 ? max : upTo, "value")}`,
                      ],
                    ]
              ),
            ]}
            classNames={classNames}
          />
        ) : null}
      </div>
    );
  }
);
