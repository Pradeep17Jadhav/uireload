/** PieChart: the parts of a whole as slices of a circle or a ring. */

import { forwardRef, useMemo } from "react";
import {
  cssLength,
  formatNumber,
  cx,
  isRenderable,
  useDefaultProps,
  useLocale,
  useTranslator,
  numberFormat,
} from "../../internal";
import { ChartTooltip, inkOf, useActive } from "../../internal/chart-frame";
import { ChartTable } from "../../internal/chart-table";
import type { PieChartProps } from "./pie-chart.types";

/** Half of the box that the circle is drawn in. */
const RADIUS = 50;
/** Where the ring of a donut begins. */
const HOLE = 32;

const place = (share: number, radius: number): string => {
  const angle = share * 2 * Math.PI;
  return `${(50 + radius * Math.sin(angle)).toFixed(3)} ${(50 - radius * Math.cos(angle)).toFixed(3)}`;
};

/** A slice from one share of the circle to another. */
function slicePath(from: number, to: number, hole: number): string {
  /* A whole circle has no corners to draw an arc between, so it stops just short of one. */
  const end = Math.min(to, from + 0.9999);
  const isLarge = end - from > 0.5 ? 1 : 0;
  const outer = `M${place(from, RADIUS)}A${RADIUS} ${RADIUS} 0 ${isLarge} 1 ${place(end, RADIUS)}`;
  return hole === 0
    ? `${outer}L50 50Z`
    : `${outer}L${place(end, hole)}A${hole} ${hole} 0 ${isLarge} 0 ${place(from, hole)}Z`;
}

/**
 * Slices of a ring or a circle, that show how a whole is divided.
 *
 * **Use when** two to six parts add up to a whole, and one or two of them stand out.
 *
 * **Use instead:** `BarChart` or `BarList` to compare parts of about the same size, `BreakdownBar` where there is
 * little height.
 *
 * **Note:** there are eight colours, and slices after the eighth are grey. Put the small ones together as "Other".
 *
 * @example
 * ```tsx
 * import { PieChart } from "uireload/components/pie-chart";
 *
 * <PieChart
 *   label="Spending"
 *   center="€2,000"
 *   items={[
 *     { label: "Rent", value: 1200 },
 *     { label: "Food", value: 450 },
 *     { label: "Travel", value: 350 },
 *   ]}
 * />;
 * ```
 */
export const PieChart = forwardRef<HTMLDivElement, PieChartProps>(function PieChart(inProps, ref) {
  const {
    items,
    label,
    type = "donut",
    center,
    size = 200,
    legend = "side",
    formatValue,
    animate = true,
    empty,
    dataTable,
    locale: localeProp,
    messages,
    className,
    classNames,
    ...rest
  } = useDefaultProps("PieChart", inProps);
  const locale = useLocale(localeProp);
  const t = useTranslator(messages, locale);
  const percent = useMemo(
    () => numberFormat(locale, { style: "percent", maximumFractionDigits: 1 }),
    [locale]
  );

  const amount = (value: number): number => (Number.isFinite(value) && value > 0 ? value : 0);
  const total = items.reduce((sum, item) => sum + amount(item.value), 0);
  let sum = 0;
  const parts = items.map((item, index) => {
    const value = amount(item.value);
    const share = total === 0 ? 0 : value / total;
    const from = total === 0 ? 0 : sum / total;
    sum += value;
    return {
      key: item.id ?? `${index}`,
      name: item.label,
      value,
      ink: inkOf(item, index),
      from,
      to: total === 0 ? 0 : sum / total,
      share,
      text: formatValue?.(value, share) ?? percent.format(share),
    };
  });
  const slices = parts.filter((part) => part.share > 0);

  const active = useActive(slices.length, {
    first: 0,
    nearest: (x, y) => {
      const away = Math.hypot(x - 50, y - 50);
      if (away > RADIUS + 2 || (type === "donut" && away < HOLE - 4)) return null;
      const turn = Math.atan2(x - 50, 50 - y) / (2 * Math.PI);
      const share = turn < 0 ? turn + 1 : turn;
      const found = slices.findIndex((slice) => share < slice.to);
      return found === -1 ? slices.length - 1 : found;
    },
  });
  const slice = active.at === null ? undefined : slices[active.at];
  const hole = type === "donut" ? HOLE : 0;
  const words = slices.map((part) => `${part.name} ${part.text}`).join(", ");
  const middle =
    slice === undefined
      ? ""
      : place((slice.from + slice.to) / 2, hole === 0 ? 32 : (50 + hole) / 2);
  const [x = 50, y = 50] = middle.split(" ").map(Number);

  return (
    <div
      {...rest}
      ref={ref}
      className={cx("uir-chart", "uir-pie-chart", classNames?.root, className)}
      data-animate={animate ? "" : undefined}
      data-legend={legend}
    >
      {total === 0 ? (
        <div className={cx("uir-chart__empty", classNames?.empty)} role="group" aria-label={label}>
          {empty ?? t("sparkline.empty")}
        </div>
      ) : (
        <>
          <div
            {...active.handlers}
            role="group"
            aria-roledescription={t("chart.role")}
            aria-label={`${label}: ${words}`}
            tabIndex={0}
            className={cx("uir-pie-chart__plot", classNames?.plot)}
            style={{ inlineSize: cssLength(size) }}
          >
            <svg
              viewBox="0 0 100 100"
              className="uir-chart__svg"
              width="100%"
              height="100%"
              focusable="false"
              aria-hidden="true"
            >
              {slices.map((part) => (
                <path
                  key={part.key}
                  {...part.ink}
                  className={cx("uir-chart__slice", classNames?.slice)}
                  data-dimmed={slice !== undefined && slice !== part ? "" : undefined}
                  /* One slice alone is a whole ring, and a line across it would look like a second one. */
                  data-whole={slices.length === 1 ? "" : undefined}
                  vectorEffect="non-scaling-stroke"
                  d={slicePath(part.from, part.to, hole)}
                />
              ))}
            </svg>
            {type === "donut" && isRenderable(center) ? (
              <div className={cx("uir-pie-chart__center", classNames?.center)}>{center}</div>
            ) : null}
            {slice === undefined ? null : (
              <ChartTooltip
                content={{
                  x,
                  y,
                  rows: [{ key: slice.key, label: slice.name, value: slice.text, ink: slice.ink }],
                }}
                narrow={false}
                classNames={classNames}
              />
            )}
            <span className="uir-visually-hidden" aria-live="polite">
              {slice === undefined ? null : `${slice.name} ${slice.text}`}
            </span>
          </div>
          {legend === "none" ? null : (
            /* The names and shares are in the name of the circle, so they are not read twice. */
            <ul className={cx("uir-pie-chart__legend", classNames?.legend)} aria-hidden="true">
              {parts.map((part) => (
                <li
                  key={part.key}
                  className={cx("uir-pie-chart__item", classNames?.item)}
                  data-active={slice !== undefined && slice.key === part.key ? "" : undefined}
                >
                  <span {...part.ink} className="uir-chart__mark" data-shape="box" />
                  <span className={cx("uir-pie-chart__label", classNames?.label)}>{part.name}</span>
                  <span className={cx("uir-pie-chart__value", classNames?.value)}>{part.text}</span>
                </li>
              ))}
            </ul>
          )}
          {dataTable ? (
            <ChartTable
              show={dataTable}
              label={label}
              head={["", t("chart.value"), t("chart.share")]}
              rows={parts.map((part) => [
                part.name,
                formatValue === undefined ? formatNumber(part.value, locale) : part.text,
                percent.format(part.share),
              ])}
              classNames={classNames}
            />
          ) : null}
        </>
      )}
    </div>
  );
});
