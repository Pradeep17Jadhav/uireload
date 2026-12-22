/**
 * CheckList: ticked lines that say what is included. Built on `List` and `Text`.
 *
 * Static text. For boxes a person can tick, use `Checkbox`.
 */

import { forwardRef } from "react";
import { cx, glyph, isRenderable, useDefaultProps } from "../../internal";
import { List, ListItem } from "../list";
import { Text } from "../text";
import type { CheckListItem, CheckListProps } from "./check-list.types";

/**
 * Short points with a tick beside each one.
 *
 * **Use when** saying what a plan includes, or reassurance under a button.
 *
 * **Use instead:** `Checkbox` for choices the user makes, `FeatureList` for points with a
 * description and icon.
 *
 * @example
 * ```tsx
 * import { CheckList } from "uireload/components/check-list";
 *
 * <CheckList items={["Unlimited projects", "10 team members", "Version history"]} />;
 * ```
 */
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
      <List
        {...rest}
        ref={ref}
        marker="none"
        disablePadding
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
            <ListItem
              key={item.id ?? index}
              disablePadding
              className={cx("uir-check-list__item", classNames?.item)}
            >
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
            </ListItem>
          );
        })}
      </List>
    );
  }
);
