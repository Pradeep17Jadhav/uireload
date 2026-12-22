/**
 * FeatureList: a grid of points, each an icon, a title and a description. Built on `Tile` and `Text`.
 */

import { forwardRef } from "react";
import { cx, isRenderable, useDefaultProps } from "../../internal";
import { Text } from "../text";
import { Tile } from "../tile";
import type { FeatureListItem, FeatureListProps } from "./feature-list.types";

export const FeatureList = forwardRef<HTMLUListElement, FeatureListProps>(
  function FeatureList(inProps, ref) {
    const {
      items,
      columns = 2,
      layout = "inline",
      tone = "primary",
      titleAs = "h3",
      className,
      classNames,
      ...rest
    } = useDefaultProps("FeatureList", inProps);

    const content = (item: FeatureListItem) => (
      <>
        {isRenderable(item.icon) ? (
          <span className={cx("uir-feature-list__icon", classNames?.icon)} aria-hidden="true">
            {item.icon}
          </span>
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
      <ul
        {...rest}
        ref={ref}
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
              className={itemClass}
              classNames={{ body: bodyClass }}
            >
              {content(item)}
            </Tile>
          ) : (
            <li key={item.id ?? index} className={itemClass}>
              <div className={bodyClass}>{content(item)}</div>
            </li>
          )
        )}
      </ul>
    );
  }
);
