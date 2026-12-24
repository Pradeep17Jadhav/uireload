/**
 * StatGroup: a strip of short figures, each with a label. Built on `Tile`, `Text`, `TrendValue`, `Tooltip` and `Skeleton`.
 */

import { forwardRef } from "react";
import { cx, isRenderable, useDefaultProps } from "../../internal";
import { Skeleton } from "../skeleton";
import { Text } from "../text";
import { Tile } from "../tile";
import { Tooltip } from "../tooltip";
import { TrendValue } from "../trend-value";
import type { StatGroupProps } from "./stat-group.types";

/** One row up to four, then rows of three or four, whichever leaves fewer gaps. */
function defaultColumns(count: number): 1 | 2 | 3 | 4 {
  if (count <= 4) return Math.max(1, count) as 1 | 2 | 3 | 4;
  return count % 4 !== 0 && count % 3 === 0 ? 3 : 4;
}

/**
 * A strip of short figures, each with a label.
 *
 * **Use when** there are two to eight numbers of equal weight, such as totals above a table.
 *
 * **Use instead:** `MetricPanel` for one main figure, `Table` for many values.
 *
 * @example
 * ```tsx
 * import { StatGroup } from "uireload/components/stat-group";
 *
 * <StatGroup
 *   items={[
 *     { value: "12", label: "projects" },
 *     { value: "48", label: "team members" },
 *     { value: "96%", label: "on schedule" },
 *   ]}
 * />;
 * ```
 */
export const StatGroup = forwardRef<HTMLElement, StatGroupProps>(function StatGroup(inProps, ref) {
  const {
    items,
    layout = "joined",
    columns = defaultColumns(items.length),
    align = "center",
    size = "md",
    tone = "neutral",
    elevation,
    loading = false,
    locale,
    className,
    classNames,
    ...rest
  } = useDefaultProps("StatGroup", inProps);

  return (
    <Tile
      {...rest}
      ref={ref}
      padding="none"
      tone={tone}
      elevation={elevation}
      className={cx("uir-stat-group", classNames?.root, className)}
      data-layout={layout}
      data-columns={columns}
      data-align={align}
      data-size={size}
      aria-busy={loading || undefined}
    >
      <dl className={cx("uir-stat-group__list", classNames?.list)}>
        {items.map((item, index) => (
          <div
            key={item.id ?? index}
            className={cx("uir-stat-group__item", classNames?.item)}
            data-tone={item.tone}
          >
            {/* The term comes first in the source, as a definition list needs; CSS shows it second. */}
            <Text as="dt" tone="muted" className={cx("uir-stat-group__label", classNames?.label)}>
              {isRenderable(item.hint) ? (
                <Tooltip label={item.hint}>
                  <span className={cx("uir-stat-group__hint", classNames?.hint)}>{item.label}</span>
                </Tooltip>
              ) : (
                item.label
              )}
            </Text>
            <Text as="dd" variant="h2" className={cx("uir-stat-group__value", classNames?.value)}>
              {isRenderable(item.icon) ? (
                <span className={cx("uir-stat-group__icon", classNames?.icon)} aria-hidden="true">
                  {item.icon}
                </span>
              ) : null}
              {loading ? <Skeleton width="4ch" /> : item.value}
              {isRenderable(item.trend) && !loading ? (
                <span className={cx("uir-stat-group__trend", classNames?.trend)}>
                  {typeof item.trend === "number" ? (
                    <TrendValue
                      value={item.trend}
                      lowerIsBetter={item.lowerIsBetter}
                      locale={locale}
                    />
                  ) : (
                    item.trend
                  )}
                </span>
              ) : null}
            </Text>
            {isRenderable(item.description) ? (
              <Text
                as="dd"
                tone="muted"
                className={cx("uir-stat-group__description", classNames?.description)}
              >
                {item.description}
              </Text>
            ) : null}
            {isRenderable(item.chart) && !loading ? (
              <dd className={cx("uir-stat-group__chart", classNames?.chart)}>{item.chart}</dd>
            ) : null}
          </div>
        ))}
      </dl>
    </Tile>
  );
});
