/**
 * KeyValueList: lines of a label and a value, with an optional total. Built on `Text`.
 */

import { forwardRef } from "react";
import { cx, isRenderable, useDefaultProps } from "../../internal";
import { Text } from "../text";
import type { KeyValueItem, KeyValueListProps } from "./key-value-list.types";

/**
 * Lines of label and value, such as an order summary or the details of an account.
 *
 * **Use when** a few facts about one thing are read together.
 *
 * **Use instead:** `DataTable` for many things with the same facts, `StatGroup` for numbers to show off.
 *
 * **Note:** format amounts yourself and pass them as text. Digits are lined up.
 *
 * @example
 * ```tsx
 * import { KeyValueList } from "uireload/components/key-value-list";
 *
 * <KeyValueList
 *   items={[
 *     { label: "Subtotal", value: "$120.00" },
 *     { label: "Discount", value: "-$20.00", tone: "success" },
 *   ]}
 *   total={{ label: "Total", value: "$100.00" }}
 * />;
 * ```
 */
export const KeyValueList = forwardRef<HTMLDListElement, KeyValueListProps>(
  function KeyValueList(inProps, ref) {
    const {
      items,
      total,
      layout = "between",
      columns = 1,
      dividers = false,
      size = "md",
      emptyValue = "\u2013",
      className,
      classNames,
      ...rest
    } = useDefaultProps("KeyValueList", inProps);

    const line = (item: KeyValueItem, key: string | number, last = false) => (
      <div
        key={key}
        className={cx("uir-key-value-list__item", classNames?.item, last && classNames?.total)}
        data-tone={item.tone}
        data-total={last ? "" : undefined}
      >
        <Text as="dt" className={cx("uir-key-value-list__label", classNames?.label)}>
          {isRenderable(item.icon) ? (
            <span className={cx("uir-key-value-list__icon", classNames?.icon)} aria-hidden="true">
              {item.icon}
            </span>
          ) : null}
          <span>
            {item.label}
            {isRenderable(item.description) ? (
              <span className={cx("uir-key-value-list__description", classNames?.description)}>
                {item.description}
              </span>
            ) : null}
          </span>
        </Text>
        <Text as="dd" className={cx("uir-key-value-list__value", classNames?.value)}>
          <span>{isRenderable(item.value) && item.value !== "" ? item.value : emptyValue}</span>
          {isRenderable(item.action) ? (
            <span className={cx("uir-key-value-list__action", classNames?.action)}>
              {item.action}
            </span>
          ) : null}
        </Text>
      </div>
    );

    return (
      <dl
        {...rest}
        ref={ref}
        className={cx("uir-key-value-list", classNames?.root, className)}
        data-layout={layout}
        data-columns={columns}
        data-dividers={dividers ? "" : undefined}
        data-size={size}
      >
        {items.map((item, index) => line(item, item.id ?? index))}
        {total === undefined ? null : line(total, "total", true)}
      </dl>
    );
  }
);
