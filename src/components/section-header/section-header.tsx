/**
 * SectionHeader: the eyebrow, heading, description and actions that open a section. Built on `Text`.
 */

import { forwardRef } from "react";
import { cx, isRenderable, useDefaultProps } from "../../internal";
import { Text } from "../text";
import type { SectionHeaderProps } from "./section-header.types";

export const SectionHeader = forwardRef<HTMLDivElement, SectionHeaderProps>(
  function SectionHeader(inProps, ref) {
    const {
      title,
      eyebrow,
      description,
      actions,
      titleAs = "h2",
      titleId,
      size = "md",
      align = "start",
      layout = "stacked",
      tone = "primary",
      className,
      classNames,
      ...rest
    } = useDefaultProps("SectionHeader", inProps);

    return (
      <div
        {...rest}
        ref={ref}
        className={cx("uir-section-header", classNames?.root, className)}
        data-size={size}
        data-align={layout === "split" ? "start" : align}
        data-layout={layout}
        data-tone={tone}
      >
        <div className={cx("uir-section-header__copy", classNames?.copy)}>
          {isRenderable(eyebrow) ? (
            <Text overline className={cx("uir-section-header__eyebrow", classNames?.eyebrow)}>
              {eyebrow}
            </Text>
          ) : null}
          <Text
            as={titleAs}
            variant="h2"
            id={titleId}
            className={cx("uir-section-header__title", classNames?.title)}
          >
            {title}
          </Text>
          {isRenderable(description) ? (
            <Text
              tone="muted"
              className={cx("uir-section-header__description", classNames?.description)}
            >
              {description}
            </Text>
          ) : null}
        </div>
        {isRenderable(actions) ? (
          <div className={cx("uir-section-header__actions", classNames?.actions)}>{actions}</div>
        ) : null}
      </div>
    );
  }
);
