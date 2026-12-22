/**
 * SectionHeader: the eyebrow, heading, description and actions that open a section. Built on `Text`.
 */

import { forwardRef } from "react";
import { cx, isRenderable, useDefaultProps } from "../../internal";
import { Text } from "../text";
import type { SectionHeaderProps } from "./section-header.types";

/**
 * The top of a section: small label, heading, description and actions.
 *
 * **Use when** a page or section needs more than a bare heading.
 *
 * **Use instead:** `Text` for a heading alone, `CallToAction` for a closing banner,
 * `DialogTitle` in a dialog.
 *
 * **Note:** Set `titleAs` to the right heading level; it does not change the size.
 *
 * @example
 * ```tsx
 * import { Button } from "uireload/components/button";
 * import { SectionHeader } from "uireload/components/section-header";
 *
 * <SectionHeader
 *   eyebrow="Planning"
 *   title="Plan the week in one place"
 *   description="Tasks, dates and owners stay together."
 *   actions={<Button variant="solid">Create a project</Button>}
 * />;
 * ```
 */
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
              /* Not a `p`, which cannot hold a list or another paragraph. */
              as="div"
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
