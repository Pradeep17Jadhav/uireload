/**
 * FeatureList: a grid of points, each an icon, a title and a description. Built on
 * `List`, `Tile`, `Avatar` and `Text`.
 */

import { forwardRef } from "react";
import { cx, isRenderable, useDefaultProps } from "../../internal";
import { Avatar } from "../avatar";
import { List, ListItem } from "../list";
import { Text } from "../text";
import { Tile } from "../tile";
import type { FeatureListItem, FeatureListProps } from "./feature-list.types";

/**
 * A grid of points, each with an icon, title and description.
 *
 * **Use when** listing what a product or plan offers.
 *
 * **Use instead:** `CheckList` for one-line points, `StepCards` when order matters, `ActionCard`
 * when each point is a link.
 *
 * @example
 * ```tsx
 * import { FeatureList } from "uireload/components/feature-list";
 * import LockOutlined from "uireload/icons/LockOutlined";
 *
 * <FeatureList
 *   columns={3}
 *   items={[
 *     { title: "Access by role", description: "Choose who can edit.", icon: <LockOutlined /> },
 *     { title: "Full history", description: "Go back to any version." },
 *   ]}
 * />;
 * ```
 */
export const FeatureList = forwardRef<HTMLUListElement, FeatureListProps>(
  function FeatureList(inProps, ref) {
    const {
      items,
      columns = 2,
      layout = "inline",
      tone = "primary",
      elevation,
      titleAs = "h3",
      className,
      classNames,
      ...rest
    } = useDefaultProps("FeatureList", inProps);

    const content = (item: FeatureListItem) => (
      <>
        {isRenderable(item.icon) ? (
          <Avatar
            aria-hidden="true"
            variant="rounded"
            size="lg"
            tone={tone}
            className={cx("uir-feature-list__icon", classNames?.icon)}
          >
            {item.icon}
          </Avatar>
        ) : null}
        <div className={cx("uir-feature-list__copy", classNames?.copy)}>
          <Text
            as={titleAs}
            variant="h4"
            className={cx("uir-feature-list__title", classNames?.title)}
          >
            {item.title}
          </Text>
          {isRenderable(item.description) ? (
            <Text
              as="div"
              tone="muted"
              className={cx("uir-feature-list__description", classNames?.description)}
            >
              {item.description}
            </Text>
          ) : null}
        </div>
      </>
    );

    const itemClass = cx("uir-feature-list__item", classNames?.item);
    const bodyClass = cx("uir-feature-list__body", classNames?.body);

    return (
      <List
        {...rest}
        ref={ref}
        marker="none"
        disablePadding
        // Safari drops the list role from a list with no markers, so it is stated.
        role="list"
        className={cx("uir-feature-list", classNames?.root, className)}
        data-columns={columns}
        data-layout={layout}
        data-tone={tone}
      >
        {items.map((item, index) =>
          layout === "card" ? (
            <Tile
              key={item.id ?? index}
              as="li"
              fullHeight
              elevation={elevation}
              className={itemClass}
              classNames={{ body: bodyClass }}
            >
              {content(item)}
            </Tile>
          ) : (
            <ListItem key={item.id ?? index} disablePadding className={itemClass}>
              <div className={bodyClass}>{content(item)}</div>
            </ListItem>
          )
        )}
      </List>
    );
  }
);
