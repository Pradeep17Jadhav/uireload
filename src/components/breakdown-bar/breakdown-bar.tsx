/** BreakdownBar: one bar divided into the parts of a whole. Built on `List` and `Text`. */

import { forwardRef, type CSSProperties } from "react";
import { cx, isRenderable, useTranslator, useDefaultProps, useSafeId } from "../../internal";
import type { Tone } from "../../foundations";
import { List, ListItem } from "../list";
import { Text } from "../text";
import type { BreakdownBarProps } from "./breakdown-bar.types";

const TONES: readonly Tone[] = [
  "primary",
  "info",
  "success",
  "warning",
  "secondary",
  "danger",
  "neutral",
];

/**
 * A single bar that shows how a whole is divided, with a name and share for each part.
 *
 * **Use when** two to six parts add up to something: spending by category, storage by kind of file.
 *
 * **Use instead:** `Loader` for progress of one thing, a chart from a chart library to compare over time.
 *
 * **Note:** give a part the same colour everywhere it appears. The names carry the meaning, not the
 * colours.
 *
 * @example
 * ```tsx
 * import { BreakdownBar } from "uireload/components/breakdown-bar";
 *
 * <BreakdownBar
 *   label="Spending"
 *   items={[
 *     { label: "Rent", value: 1200 },
 *     { label: "Food", value: 450 },
 *     { label: "Travel", value: 350 },
 *   ]}
 * />;
 * ```
 */
export const BreakdownBar = forwardRef<HTMLDivElement, BreakdownBarProps>(
  function BreakdownBar(inProps, ref) {
    const {
      items,
      label,
      total,
      showLabel = true,
      summary,
      formatValue,
      legend = "bottom",
      size = "md",
      messages,
      className,
      classNames,
      ...rest
    } = useDefaultProps("BreakdownBar", inProps);
    const t = useTranslator(messages);
    const labelId = useSafeId("uir-breakdown");

    const amount = (value: number): number => (Number.isFinite(value) && value > 0 ? value : 0);
    const sum = items.reduce((all, item) => all + amount(item.value), 0);
    /* A whole smaller than its parts would push them out of the bar. */
    const whole = Math.max(amount(total ?? 0), sum);
    const parts = items.map((item, index) => {
      const value = amount(item.value);
      const share = whole === 0 ? 0 : value / whole;
      return {
        key: item.id ?? index,
        name: item.label,
        value,
        tone: item.tone ?? TONES[index % TONES.length],
        style: item.color === undefined ? undefined : ({ "--_part": item.color } as CSSProperties),
        text: formatValue?.(value, share) ?? `${Math.round(share * 100)}%`,
      };
    });
    const hasLegend = legend !== "none" && parts.length > 0;
    const words = parts.map((part) => `${part.name} ${part.text}`).join(", ");

    return (
      <div
        role="group"
        aria-label={showLabel ? undefined : label}
        aria-labelledby={showLabel ? labelId : undefined}
        {...rest}
        ref={ref}
        className={cx("uir-breakdown-bar", classNames?.root, className)}
        data-size={size}
      >
        {showLabel || isRenderable(summary) ? (
          <div className={cx("uir-breakdown-bar__header", classNames?.header)}>
            {showLabel ? (
              <Text as="div" id={labelId} className="uir-breakdown-bar__title">
                {label}
              </Text>
            ) : null}
            {isRenderable(summary) ? (
              <Text as="div" className="uir-breakdown-bar__summary">
                {summary}
              </Text>
            ) : null}
          </div>
        ) : null}
        <div
          {...(hasLegend
            ? { "aria-hidden": true }
            : { role: "img", "aria-label": words === "" ? t("breakdownBar.empty") : words })}
          className={cx("uir-breakdown-bar__bar", classNames?.bar)}
        >
          {parts.map((part) =>
            part.value === 0 ? null : (
              <span
                key={part.key}
                title={`${part.name} ${part.text}`}
                className={cx("uir-breakdown-bar__segment", classNames?.segment)}
                data-tone={part.tone}
                style={{ flexGrow: part.value / whole, ...part.style }}
              />
            )
          )}
          {whole > sum ? (
            <span className="uir-breakdown-bar__rest" style={{ flexGrow: (whole - sum) / whole }} />
          ) : null}
        </div>
        {hasLegend ? (
          <List
            role="list"
            disablePadding
            className={cx("uir-breakdown-bar__legend", classNames?.legend)}
            data-layout={legend}
          >
            {parts.map((part) => (
              <ListItem
                key={part.key}
                disablePadding
                className={cx("uir-breakdown-bar__item", classNames?.item)}
              >
                <span
                  aria-hidden="true"
                  className={cx("uir-breakdown-bar__mark", classNames?.mark)}
                  data-tone={part.tone}
                  style={part.style}
                />
                <Text as="span" className={cx("uir-breakdown-bar__label", classNames?.label)}>
                  {part.name}
                </Text>{" "}
                <Text as="span" className={cx("uir-breakdown-bar__value", classNames?.value)}>
                  {part.text}
                </Text>
              </ListItem>
            ))}
          </List>
        ) : null}
      </div>
    );
  }
);
