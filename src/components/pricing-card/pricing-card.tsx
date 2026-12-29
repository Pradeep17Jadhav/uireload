/** PricingCard: one plan with its price. Built on `Tile`, `Text`, `Chip` and `CheckList`. */

import { forwardRef, type ReactNode } from "react";
import {
  cx,
  glyph,
  isRenderable,
  useTranslator,
  useDefaultProps,
  useSafeId,
  useLocale,
  numberFormat,
} from "../../internal";
import { CheckList } from "../check-list";
import { Chip } from "../chip";
import { Text } from "../text";
import { Tile } from "../tile";
import type { PricingCardProps, PricingFeature } from "./pricing-card.types";

/**
 * One plan: its name, its price, what it has and the button to choose it.
 *
 * **Use when** a page sells two to four plans side by side. Put the cards in a `Grid`.
 *
 * **Use instead:** `Table` to compare many details, `ActionCard` for a link to something without a price.
 *
 * **Note:** highlight one plan, not two. The cards in a row take the same height by themselves.
 *
 * @example
 * ```tsx
 * import { Button } from "uireload/components/button";
 * import { PricingCard } from "uireload/components/pricing-card";
 *
 * <PricingCard
 *   name="Team"
 *   price={24}
 *   period="per month"
 *   highlighted
 *   badge="Most popular"
 *   features={["20 people", "Unlimited projects", { label: "Phone support", included: false }]}
 *   action={<Button variant="solid">Choose Team</Button>}
 * />;
 * ```
 */
export const PricingCard = forwardRef<HTMLElement, PricingCardProps>(
  function PricingCard(inProps, ref) {
    const {
      name,
      price,
      currency = "USD",
      locale: localeProp,
      period,
      originalPrice,
      note,
      description,
      features = [],
      featuresTitle,
      action,
      highlighted = false,
      badge,
      tone = "primary",
      children,
      titleAs = "h3",
      messages,
      className,
      classNames,
      ...rest
    } = useDefaultProps("PricingCard", inProps);
    const locale = useLocale(localeProp) ?? "en-US";
    const t = useTranslator(messages, locale);
    const nameId = useSafeId("uir-pricing");

    /** A whole amount is written without its zeros: $24, not $24.00. */
    const written = (amount: ReactNode): ReactNode =>
      typeof amount === "number"
        ? numberFormat(locale, {
            style: "currency",
            currency,
            ...(Number.isInteger(amount) ? { maximumFractionDigits: 0 } : {}),
          }).format(amount)
        : amount;

    return (
      <Tile
        as="article"
        aria-labelledby={rest["aria-label"] === undefined ? nameId : undefined}
        {...rest}
        ref={ref}
        fullHeight
        outlined
        padding="lg"
        className={cx("uir-pricing-card", classNames?.root, className)}
        data-highlighted={highlighted ? "" : undefined}
        data-accent={tone}
      >
        <div className="uir-pricing-card__body" data-tone={tone}>
          <div className={cx("uir-pricing-card__header", classNames?.header)}>
            <Text
              as={titleAs}
              variant="h4"
              id={nameId}
              className={cx("uir-pricing-card__name", classNames?.name)}
            >
              {name}
            </Text>
            {isRenderable(badge) ? (
              <Chip
                size="sm"
                tone={tone}
                className={cx("uir-pricing-card__badge", classNames?.badge)}
              >
                {badge}
              </Chip>
            ) : null}
          </div>
          {isRenderable(description) ? (
            <Text
              as="div"
              tone="muted"
              className={cx("uir-pricing-card__description", classNames?.description)}
            >
              {description}
            </Text>
          ) : null}
          <div className="uir-pricing-card__amount">
            {isRenderable(originalPrice) ? (
              <Text
                as="s"
                tone="muted"
                className={cx("uir-pricing-card__original-price", classNames?.["original-price"])}
              >
                <span className="uir-visually-hidden">{`${t("pricingCard.before")} `}</span>
                {written(originalPrice)}
              </Text>
            ) : null}{" "}
            <Text as="span" className={cx("uir-pricing-card__price", classNames?.price)}>
              {written(price)}
            </Text>{" "}
            {isRenderable(period) ? (
              <Text
                as="span"
                tone="muted"
                className={cx("uir-pricing-card__period", classNames?.period)}
              >
                {period}
              </Text>
            ) : null}
          </div>
          {isRenderable(note) ? (
            <Text as="div" tone="muted" className={cx("uir-pricing-card__note", classNames?.note)}>
              {note}
            </Text>
          ) : null}
          {isRenderable(action) ? (
            <div className={cx("uir-pricing-card__action", classNames?.action)}>{action}</div>
          ) : null}
          {features.length > 0 ? (
            <div className={cx("uir-pricing-card__features", classNames?.features)}>
              {isRenderable(featuresTitle) ? (
                <Text
                  as="div"
                  className={cx("uir-pricing-card__features-title", classNames?.["features-title"])}
                >
                  {featuresTitle}
                </Text>
              ) : null}
              <CheckList
                size="sm"
                items={features.map((entry) => {
                  const feature: PricingFeature =
                    typeof entry === "string" ? { label: entry } : entry;
                  if (feature.included !== false)
                    return { content: feature.label, description: feature.description };
                  return {
                    content: (
                      <span className="uir-pricing-card__missing">
                        <span className="uir-visually-hidden">
                          {`${t("pricingCard.notIncluded")} `}
                        </span>
                        {feature.label}
                      </span>
                    ),
                    description: feature.description,
                    icon: glyph("minus", "uir-pricing-card__minus"),
                  };
                })}
              />
            </div>
          ) : null}
          {children}
        </div>
      </Tile>
    );
  }
);
