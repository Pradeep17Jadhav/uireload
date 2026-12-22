/**
 * MetricPanel: one headline figure, how it changed, and the figures behind it. Built on `Tile` and
 * `Text`.
 */

import { forwardRef } from "react";
import { BASE_MESSAGES, resolveMessage } from "../../i18n";
import { cx, glyph, isRenderable, useDefaultProps } from "../../internal";
import { Text } from "../text";
import { Tile } from "../tile";
import type { MetricPanelProps } from "./metric-panel.types";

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
          <span className={cx("uir-metric-panel__value", classNames?.value)}>{value}</span>
          {trend === undefined ? null : (
            <span
              className={cx("uir-metric-panel__trend", classNames?.trend)}
              data-direction={direction}
              data-tone={trendTone}
            >
              {direction === undefined ? null : (
                <>
                  {glyph("arrow-up", "uir-metric-panel__arrow")}
                  <span className="uir-visually-hidden">
                    {resolveMessage(
                      undefined,
                      BASE_MESSAGES,
                      direction === "up" ? "metricPanel.up" : "metricPanel.down"
                    )}{" "}
                  </span>
                </>
              )}
              {trend.value}
            </span>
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
                <dt className={cx("uir-metric-panel__item-label", classNames?.["item-label"])}>
                  {item.label}
                </dt>
                <dd className={cx("uir-metric-panel__item-value", classNames?.["item-value"])}>
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        ) : null}
      </Tile>
    );
  }
);
