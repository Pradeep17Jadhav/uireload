/**
 * RecordCard: one record as a card, for a grid of them or for a phone. Built on `Tile`, `Text`, `Link`,
 * `Checkbox` and `Skeleton`.
 *
 * Only the title is the link or the button, stretched over the card. So a screen reader hears a short name,
 * and the menu, the checkbox and the footer keep doing their own job.
 */

import { forwardRef, type CSSProperties } from "react";
import { cx, isRenderable, useDefaultProps, useTranslator } from "../../internal";
import { Checkbox } from "../checkbox";
import { Link } from "../link";
import { Skeleton } from "../skeleton";
import { Text } from "../text";
import { Tile } from "../tile";
import type { RecordCardProps } from "./record-card.types";

/**
 * One record as a card: its name, its main figure, its facts and its actions.
 *
 * **Use when** records are looked at one by one, or a table does not fit: accounts, orders, people.
 *
 * **Use instead:** `DataTable` to compare many, `ActionCard` for a card that only leads somewhere, `Tile`
 * for a layout of your own.
 *
 * **Note:** with `href` or `onClick` the whole card can be pressed. The controls in it still work.
 *
 * @example
 * ```tsx
 * import { RecordCard } from "uireload/components/record-card";
 *
 * <RecordCard
 *   title="Savings"
 *   subtitle="Northern Bank"
 *   value="€12,400"
 *   valueLabel="Balance"
 *   items={[
 *     { label: "Interest", value: "3.1%" },
 *     { label: "Opened", value: "4 May 2024" },
 *   ]}
 *   href="/accounts/savings"
 * />;
 * ```
 */
export const RecordCard = forwardRef<HTMLElement, RecordCardProps>(
  function RecordCard(inProps, ref) {
    const {
      title,
      textValue,
      subtitle,
      leading,
      status,
      actions,
      value,
      valueLabel,
      items = [],
      columns = 2,
      children,
      footer,
      href,
      target,
      rel,
      onClick,
      linkComponent,
      selected,
      onSelectedChange,
      loading = false,
      tone = "neutral",
      size = "md",
      titleAs = "h3",
      messages,
      className,
      classNames,
      ...rest
    } = useDefaultProps("RecordCard", inProps);
    const t = useTranslator(messages);
    const isLink = href !== undefined;
    const isPressable = !loading && (isLink || onClick !== undefined);
    const selects = selected !== undefined || onSelectedChange !== undefined;
    const name = textValue ?? (typeof title === "string" ? title : undefined);

    return (
      <Tile
        {...rest}
        ref={ref}
        tone={tone}
        padding={size}
        fullHeight
        aria-busy={loading || undefined}
        className={cx("uir-record-card", classNames?.root, className)}
        classNames={{ body: cx("uir-record-card__body", classNames?.body) }}
        data-size={size}
        data-pressable={isPressable ? "" : undefined}
        data-selected={selected === true ? "" : undefined}
      >
        <div className={cx("uir-record-card__header", classNames?.header)}>
          {selects ? (
            <Checkbox
              size="sm"
              aria-label={
                name === undefined ? t("recordCard.select") : t("recordCard.selectNamed", { name })
              }
              checked={selected ?? false}
              disabled={loading}
              onCheckedChange={(next) => onSelectedChange?.(next)}
              className="uir-record-card__checkbox"
            />
          ) : null}
          {isRenderable(leading) ? (
            <span className={cx("uir-record-card__leading", classNames?.leading)}>{leading}</span>
          ) : null}
          <div className={cx("uir-record-card__heading", classNames?.heading)}>
            <Text
              as={titleAs}
              variant="h4"
              className={cx("uir-record-card__title", classNames?.title)}
            >
              {loading ? (
                <Skeleton width="60%" />
              ) : isPressable ? (
                <Link
                  as={isLink ? linkComponent : "button"}
                  type={isLink ? undefined : "button"}
                  href={href}
                  target={target}
                  rel={rel}
                  onClick={onClick}
                  tone="neutral"
                  underline="none"
                  className="uir-record-card__link"
                >
                  {title}
                </Link>
              ) : (
                title
              )}
            </Text>
            {isRenderable(subtitle) ? (
              <Text
                as="div"
                tone="muted"
                className={cx("uir-record-card__subtitle", classNames?.subtitle)}
              >
                {loading ? <Skeleton width="40%" /> : subtitle}
              </Text>
            ) : null}
          </div>
          {isRenderable(status) && !loading ? (
            <span className={cx("uir-record-card__status", classNames?.status)}>{status}</span>
          ) : null}
          {isRenderable(actions) ? (
            <span className={cx("uir-record-card__actions", classNames?.actions)}>{actions}</span>
          ) : null}
        </div>
        {isRenderable(value) ? (
          <div className={cx("uir-record-card__value", classNames?.value)}>
            {isRenderable(valueLabel) ? (
              <Text as="div" tone="muted" className="uir-record-card__value-label">
                {valueLabel}
              </Text>
            ) : null}
            <Text as="div" variant="h2" className="uir-record-card__figure">
              {loading ? <Skeleton width="50%" /> : value}
            </Text>
          </div>
        ) : null}
        {items.length > 0 ? (
          <dl
            className={cx("uir-record-card__items", classNames?.items)}
            style={{ "--_columns": columns } as CSSProperties}
          >
            {items.map((item, index) => (
              <div key={item.id ?? index} className={cx("uir-record-card__item", classNames?.item)}>
                <dt>{item.label}</dt>
                <dd>{loading ? <Skeleton width="70%" /> : item.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
        {isRenderable(children) ? (
          <div className={cx("uir-record-card__content", classNames?.content)}>{children}</div>
        ) : null}
        {isRenderable(footer) ? (
          <div className={cx("uir-record-card__footer", classNames?.footer)}>{footer}</div>
        ) : null}
      </Tile>
    );
  }
);
