/**
 * CheckList: ticked lines that say what is included. Built on `Text`.
 *
 * Static text. For boxes a person can tick, use `Checkbox`.
 */

import { forwardRef } from "react";
import { cx, glyph, isRenderable, useDefaultProps } from "../../internal";
import { Text } from "../text";
import type { CheckListItem, CheckListProps } from "./check-list.types";

export const CheckList = forwardRef<HTMLUListElement, CheckListProps>(
  function CheckList(inProps, ref) {
    const {
      items,
      orientation = "vertical",
      columns = 1,
      icon,
      size = "md",
      tone = "success",
      className,
      classNames,
      ...rest
    } = useDefaultProps("CheckList", inProps);

    return (
      <ul
        {...rest}
        ref={ref}
        // Safari drops the list role from a list with no markers, so it is stated.
        role="list"
        className={cx("uir-check-list", classNames?.root, className)}
        data-orientation={orientation}
        data-columns={orientation === "vertical" ? columns : undefined}
        data-size={size}
        data-tone={tone}
      >
        {items.map((entry, index) => {
          const item: CheckListItem = typeof entry === "string" ? { content: entry } : entry;
          return (
            <li key={item.id ?? index} className={cx("uir-check-list__item", classNames?.item)}>
              <span className={cx("uir-check-list__icon", classNames?.icon)} aria-hidden="true">
                {item.icon ?? icon ?? glyph("check")}
              </span>
              <div className={cx("uir-check-list__copy", classNames?.copy)}>
                <Text as="div" className={cx("uir-check-list__content", classNames?.content)}>
                  {item.content}
                </Text>
                {isRenderable(item.description) ? (
                  <Text
                    as="div"
                    tone="muted"
                    className={cx("uir-check-list__description", classNames?.description)}
                  >
                    {item.description}
                  </Text>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
    );
  }
);
