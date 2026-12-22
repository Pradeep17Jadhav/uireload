/** MediaFeature: rows of a picture beside its text. Built on `Text` and `CheckList`. */

import { forwardRef } from "react";
import { cx, isRenderable, useDefaultProps } from "../../internal";
import { CheckList } from "../check-list";
import { Text } from "../text";
import type { MediaFeatureProps } from "./media-feature.types";

/**
 * Features with a picture beside the text, from side to side.
 *
 * **Use when** a landing page explains two to five things that are easier to see than to describe.
 *
 * **Use instead:** `FeatureList` for many short points with an icon, `Carousel` for pictures without text.
 *
 * **Note:** the text comes first in the page, also when the picture is at the start. In a narrow place the
 * picture goes under it.
 *
 * @example
 * ```tsx
 * import { MediaFeature } from "uireload/components/media-feature";
 *
 * <MediaFeature
 *   items={[
 *     {
 *       title: "See where the money goes",
 *       description: "Every payment is sorted for you.",
 *       points: ["By category", "By month"],
 *       media: <img src="/spending.png" alt="A chart of spending by category" />,
 *     },
 *   ]}
 * />;
 * ```
 */
export const MediaFeature = forwardRef<HTMLDivElement, MediaFeatureProps>(
  function MediaFeature(inProps, ref) {
    const {
      items,
      mediaSide = "alternate",
      align = "center",
      size = "md",
      titleAs = "h3",
      className,
      classNames,
      ...rest
    } = useDefaultProps("MediaFeature", inProps);

    return (
      <div
        {...rest}
        ref={ref}
        className={cx("uir-media-feature", classNames?.root, className)}
        data-align={align}
        data-size={size}
      >
        {items.map((item, index) => {
          const side = mediaSide === "alternate" ? (index % 2 === 0 ? "end" : "start") : mediaSide;
          return (
            <div
              key={item.id ?? index}
              className={cx("uir-media-feature__row", classNames?.row)}
              data-media={side}
            >
              <div className={cx("uir-media-feature__copy", classNames?.copy)}>
                {isRenderable(item.eyebrow) ? (
                  <Text as="div" className={cx("uir-media-feature__eyebrow", classNames?.eyebrow)}>
                    {item.eyebrow}
                  </Text>
                ) : null}
                <Text
                  as={titleAs}
                  variant="h3"
                  className={cx("uir-media-feature__title", classNames?.title)}
                >
                  {item.title}
                </Text>
                {isRenderable(item.description) ? (
                  <Text
                    as="div"
                    tone="muted"
                    className={cx("uir-media-feature__description", classNames?.description)}
                  >
                    {item.description}
                  </Text>
                ) : null}
                {item.points !== undefined && item.points.length > 0 ? (
                  <CheckList
                    size={size}
                    items={item.points}
                    className={cx("uir-media-feature__points", classNames?.points)}
                  />
                ) : null}
                {isRenderable(item.actions) ? (
                  <div className={cx("uir-media-feature__actions", classNames?.actions)}>
                    {item.actions}
                  </div>
                ) : null}
              </div>
              <div className={cx("uir-media-feature__media", classNames?.media)}>{item.media}</div>
            </div>
          );
        })}
      </div>
    );
  }
);
