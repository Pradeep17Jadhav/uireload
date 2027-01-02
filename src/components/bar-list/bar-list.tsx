/** BarList: names and amounts in rows, each with a bar as long as its amount. Built on `List`, `Text`, `Link` and `Button`. */

import { forwardRef, useState } from "react";
import {
  cx,
  isRenderable,
  useDefaultProps,
  useLocale,
  useTranslator,
  formatNumber,
} from "../../internal";
import { Button } from "../button";
import { Link } from "../link";
import { List, ListItem } from "../list";
import { Text } from "../text";
import type { BarListProps } from "./bar-list.types";

/**
 * A few names in order of their amount, each with a bar.
 *
 * **Use when** people compare parts and read their amounts: spending by category, top products, holdings.
 *
 * **Use instead:** `BreakdownBar` for the parts of a whole in one line, `DataTable` for more columns.
 *
 * @example
 * ```tsx
 * import { BarList } from "uireload/components/bar-list";
 *
 * <BarList
 *   label="Spending by category"
 *   items={[
 *     { id: "rent", label: "Rent", value: 900 },
 *     { id: "food", label: "Food", value: 420 },
 *     { id: "travel", label: "Travel", value: 160 },
 *   ]}
 *   formatValue={(value) => `€${value}`}
 * />;
 * ```
 */
export const BarList = forwardRef<HTMLDivElement, BarListProps>(function BarList(inProps, ref) {
  const {
    items,
    label,
    order = "value",
    variant = "behind",
    max,
    showShare = false,
    total,
    limit,
    formatValue,
    onItemClick,
    linkComponent,
    tone = "primary",
    size = "md",
    empty,
    locale: localeProp,
    messages,
    className,
    classNames,
    ...rest
  } = useDefaultProps("BarList", inProps);
  const locale = useLocale(localeProp);
  const t = useTranslator(messages, locale);
  const [isOpen, setIsOpen] = useState(false);

  const sorted = order === "value" ? [...items].sort((a, b) => b.value - a.value) : items;
  const isCut = limit !== undefined && items.length > limit;
  const shown = isCut && !isOpen ? sorted.slice(0, limit) : sorted;
  const longest = max ?? items.reduce((most, { value }) => Math.max(most, Math.abs(value)), 0);
  const whole = total ?? items.reduce((sum, { value }) => sum + Math.max(0, value), 0);
  const write = (value: number): string => formatValue?.(value) ?? formatNumber(value, locale);
  const shareOf = (value: number): string =>
    formatNumber(whole > 0 ? value / whole : 0, locale, {
      style: "percent",
      maximumFractionDigits: 1,
    });

  return (
    <div
      {...rest}
      ref={ref}
      className={cx("uir-bar-list", classNames?.root, className)}
      data-variant={variant}
      data-size={size}
    >
      {items.length === 0 ? (
        empty
      ) : (
        <List
          disablePadding
          aria-label={label}
          className={cx("uir-bar-list__list", classNames?.list)}
        >
          {shown.map((item) => {
            const isLink = item.href !== undefined;
            const name =
              isLink || onItemClick !== undefined ? (
                <Link
                  as={isLink ? linkComponent : "button"}
                  type={isLink ? undefined : "button"}
                  href={item.href}
                  target={item.target}
                  rel={item.rel}
                  tone="neutral"
                  underline="hover"
                  className="uir-bar-list__link"
                  onClick={onItemClick === undefined ? undefined : () => onItemClick(item.id)}
                >
                  {item.label}
                </Link>
              ) : (
                item.label
              );
            const length = longest > 0 ? Math.min(100, (Math.abs(item.value) / longest) * 100) : 0;
            return (
              <ListItem
                key={item.id}
                className={cx("uir-bar-list__item", classNames?.item)}
                data-tone={item.tone ?? (item.value < 0 ? "danger" : tone)}
                data-clickable={isLink || onItemClick !== undefined ? "" : undefined}
              >
                <span className="uir-bar-list__track" aria-hidden="true">
                  <span
                    className={cx("uir-bar-list__bar", classNames?.bar)}
                    style={{ inlineSize: `${length}%` }}
                  />
                </span>
                {isRenderable(item.icon) ? (
                  <span className={cx("uir-bar-list__icon", classNames?.icon)} aria-hidden="true">
                    {item.icon}
                  </span>
                ) : null}
                <span className="uir-bar-list__copy">
                  <Text as="span" className={cx("uir-bar-list__label", classNames?.label)}>
                    {name}
                  </Text>
                  {isRenderable(item.description) ? (
                    <Text
                      as="span"
                      tone="muted"
                      className={cx("uir-bar-list__description", classNames?.description)}
                    >
                      {item.description}
                    </Text>
                  ) : null}
                </span>
                <Text as="span" className={cx("uir-bar-list__value", classNames?.value)}>
                  {write(item.value)}
                </Text>
                {showShare ? (
                  <Text
                    as="span"
                    tone="muted"
                    className={cx("uir-bar-list__share", classNames?.share)}
                  >
                    {shareOf(item.value)}
                  </Text>
                ) : null}
                {isRenderable(item.detail) ? (
                  <span className={cx("uir-bar-list__detail", classNames?.detail)}>
                    {item.detail}
                  </span>
                ) : null}
              </ListItem>
            );
          })}
        </List>
      )}
      {isCut ? (
        <Button
          size="sm"
          variant="ghost"
          tone="neutral"
          aria-expanded={isOpen}
          className={cx("uir-bar-list__more", classNames?.more)}
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? t("barList.less") : t("barList.more", { count: items.length - (limit ?? 0) })}
        </Button>
      ) : null}
    </div>
  );
});
