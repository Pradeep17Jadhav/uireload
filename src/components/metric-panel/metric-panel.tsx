/**
 * MetricPanel: one headline figure, how it changed, and the figures behind it. Built on `Tile`,
 * `Text` and `Chip`.
 */

import { forwardRef } from "react";
import { BASE_MESSAGES, resolveMessage } from "../../i18n";
import { cx, glyph, isRenderable, useDefaultProps } from "../../internal";
import { Chip } from "../chip";
import { Text } from "../text";
import { Tile } from "../tile";
import type { MetricPanelProps } from "./metric-panel.types";

/**
 * One main figure, how it changed, and the figures behind it.
 *
 * **Use when** one number leads a dashboard: a balance, revenue, a score.
 *
 * **Use instead:** `StatGroup` for several figures of equal weight.
 *
 * **Note:** `trend.direction` picks the arrow and, by default, green for up and red for down.
 * Set `trend.tone` when up is bad.
 *
 * @example
 * ```tsx
 * import { MetricPanel } from "uireload/components/metric-panel";
 *
 * <MetricPanel
 *   label="Monthly revenue"
 *   value="₹15,12,480"
 *   trend={{ value: "2.4%", direction: "up" }}
 *   caption="Compared with last month"
 *   items={[{ label: "Orders", value: "1,204" }]}
 * />;
 * ```
 */
export const MetricPanel = forwardRef<HTMLElement, MetricPanelProps>(
  function MetricPanel(inProps, ref) {
    const {
      label,
      value,
      trend,
      caption,
      items = [],
      actions,
      children,
      variant = "outline",
      tone = "primary",
      size = "md",
      labelAs = "h3",
      className,
      classNames,
      ...rest
    } = useDefaultProps("MetricPanel", inProps);

    const direction = trend?.direction;
    const trendTone =
      trend?.tone ?? (direction === "up" ? "success" : direction === "down" ? "danger" : "neutral");

    return (
      <Tile
        {...rest}
        ref={ref}
        tone={tone}
        className={cx("uir-metric-panel", classNames?.root, className)}
        classNames={{ body: cx("uir-metric-panel__body", classNames?.body) }}
        data-variant={variant}
        data-size={size}
      >
        <div className={cx("uir-metric-panel__header", classNames?.header)}>
          <Text
            as={labelAs}
            variant="h5"
            className={cx("uir-metric-panel__label", classNames?.label)}
          >
            {label}
          </Text>
          {isRenderable(actions) ? (
            <div className={cx("uir-metric-panel__actions", classNames?.actions)}>{actions}</div>
          ) : null}
        </div>
        <div className={cx("uir-metric-panel__figure", classNames?.figure)}>
          <Text as="div" variant="h1" className={cx("uir-metric-panel__value", classNames?.value)}>
            {value}
          </Text>
          {trend === undefined ? null : (
            <Chip
              size="sm"
              tone={trendTone}
              icon={direction === undefined ? undefined : glyph("arrow-up")}
              className={cx("uir-metric-panel__trend", classNames?.trend)}
              data-direction={direction}
            >
              {direction === undefined ? null : (
                <span className="uir-visually-hidden">
                  {resolveMessage(
                    undefined,
                    BASE_MESSAGES,
                    direction === "up" ? "metricPanel.up" : "metricPanel.down"
                  )}{" "}
                </span>
              )}
              {trend.value}
            </Chip>
          )}
        </div>
        {isRenderable(caption) ? (
          <Text as="div" className={cx("uir-metric-panel__caption", classNames?.caption)}>
            {caption}
          </Text>
        ) : null}
        {isRenderable(children) ? (
          <div className={cx("uir-metric-panel__content", classNames?.content)}>{children}</div>
        ) : null}
        {items.length > 0 ? (
          <dl className={cx("uir-metric-panel__items", classNames?.items)}>
            {items.map((item, index) => (
              <div
                key={item.id ?? index}
                className={cx("uir-metric-panel__item", classNames?.item)}
              >
                <Text
                  as="dt"
                  className={cx("uir-metric-panel__item-label", classNames?.["item-label"])}
                >
                  {item.label}
                </Text>
                <Text
                  as="dd"
                  className={cx("uir-metric-panel__item-value", classNames?.["item-value"])}
                >
                  {item.value}
                </Text>
              </div>
            ))}
          </dl>
        ) : null}
      </Tile>
    );
  }
);
