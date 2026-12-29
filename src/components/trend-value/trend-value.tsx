/** TrendValue: how much a number changed, with its direction in a colour, a sign and words. */

import { forwardRef } from "react";
import {
  cx,
  glyph,
  isRenderable,
  useDefaultProps,
  useLocale,
  useTranslator,
  numberFormat,
} from "../../internal";
import type { TrendValueProps } from "./trend-value.types";

/**
 * How much a number changed, with its direction.
 *
 * **Use when** a figure went up or down: a gain, a change since last month, a difference between two plans.
 *
 * **Use instead:** `Sparkline` for how it got there, `Chip` for a state.
 *
 * **Note:** the colour says good or bad, and the arrow says up or down. Set `lowerIsBetter` for costs.
 *
 * @example
 * ```tsx
 * import { TrendValue } from "uireload/components/trend-value";
 *
 * <TrendValue value={4.2} caption="since May" />;
 * ```
 */
export const TrendValue = forwardRef<HTMLSpanElement, TrendValueProps>(
  function TrendValue(inProps, ref) {
    const {
      value,
      format = "percent",
      currency,
      decimals = 2,
      formatValue,
      sign = "arrow",
      lowerIsBetter = false,
      tone: toneProp,
      variant = "text",
      size = "md",
      caption,
      locale: localeProp,
      messages,
      className,
      classNames,
      ...rest
    } = useDefaultProps("TrendValue", inProps);
    const locale = useLocale(localeProp);
    const t = useTranslator(messages, locale);

    const isKnown = value !== null && Number.isFinite(value);
    const write = (amount: number): string => {
      if (formatValue !== undefined) return formatValue(amount);
      const isMoney = format === "currency" && currency !== undefined;
      const options: Intl.NumberFormatOptions = {
        maximumFractionDigits: decimals,
        ...(format === "percent" ? { style: "percent" } : {}),
        /* A currency brings its own least number of digits, two for most, unless `decimals` asks for fewer. */
        ...(isMoney ? { style: "currency", currency } : {}),
        ...(isMoney && decimals < 2 ? { minimumFractionDigits: 0 } : {}),
      };
      return numberFormat(locale, options).format(format === "percent" ? amount / 100 : amount);
    };
    const text = isKnown ? write(Math.abs(value)) : "–";
    /* 0.001% is written as "0%", and an arrow beside a 0 would make no sense. */
    const isFlat = !isKnown || value === 0 || (formatValue === undefined && text === write(0));
    const direction = isFlat ? "flat" : value > 0 ? "up" : "down";
    const tone =
      toneProp ??
      (direction === "flat"
        ? "neutral"
        : (direction === "up") !== lowerIsBetter
          ? "success"
          : "danger");
    const words = isKnown
      ? t(
          direction === "flat"
            ? "trendValue.flat"
            : direction === "up"
              ? "trendValue.up"
              : "trendValue.down",
          { value: text }
        )
      : t("trendValue.unknown");
    const symbol = sign === "arrow" || isFlat ? "" : direction === "up" ? "+" : "\u2212";

    return (
      <span
        {...rest}
        ref={ref}
        className={cx("uir-trend-value", classNames?.root, className)}
        data-tone={tone}
        data-direction={direction}
        data-variant={variant}
        data-size={size}
      >
        <span className="uir-visually-hidden">{words}</span>
        {sign === "symbol" || !isKnown ? null : (
          <span className={cx("uir-trend-value__icon", classNames?.icon)} aria-hidden="true">
            {glyph(isFlat ? "minus" : "arrow-up")}
          </span>
        )}
        <span className={cx("uir-trend-value__value", classNames?.value)} aria-hidden="true">
          {symbol}
          {text}
        </span>
        {isRenderable(caption) ? (
          <span className={cx("uir-trend-value__caption", classNames?.caption)}>{caption}</span>
        ) : null}
      </span>
    );
  }
);
