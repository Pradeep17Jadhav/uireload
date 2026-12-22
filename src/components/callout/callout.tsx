/** Callout: a note that stands out from the text around it. Built on `Text`. */

import { forwardRef } from "react";
import { cx, isRenderable, statusGlyph, useDefaultProps, useSafeId } from "../../internal";
import { Text } from "../text";
import type { CalloutProps } from "./callout.types";

/**
 * A note set apart from the text around it: a tip, a warning, something to know first.
 *
 * **Use when** a part of an article or a help page should not be missed.
 *
 * **Use instead:** `Alert` for something that has just happened, because it is read out by itself.
 *
 * **Note:** it is part of the page and is only read where it stands.
 *
 * @example
 * ```tsx
 * import { Callout } from "uireload/components/callout";
 *
 * <Callout tone="warning" title="Back up first">
 *   The import replaces every invoice from this month.
 * </Callout>;
 * ```
 */
export const Callout = forwardRef<HTMLDivElement, CalloutProps>(function Callout(inProps, ref) {
  const {
    children,
    title,
    icon,
    tone = "info",
    variant = "soft",
    size = "md",
    actions,
    titleAs = "div",
    className,
    classNames,
    ...rest
  } = useDefaultProps("Callout", inProps);
  const titleId = useSafeId("uir-callout");
  const hasTitle = isRenderable(title);
  const shownIcon = icon === undefined ? statusGlyph(tone, "uir-callout__glyph") : icon;

  return (
    <div
      role="note"
      aria-labelledby={hasTitle && rest["aria-label"] === undefined ? titleId : undefined}
      {...rest}
      ref={ref}
      className={cx("uir-callout", classNames?.root, className)}
      data-tone={tone}
      data-variant={variant}
      data-size={size}
    >
      {isRenderable(shownIcon) ? (
        <span className={cx("uir-callout__icon", classNames?.icon)} aria-hidden="true">
          {shownIcon}
        </span>
      ) : null}
      <div className={cx("uir-callout__copy", classNames?.copy)}>
        {hasTitle ? (
          <Text
            as={titleAs}
            variant="h5"
            id={titleId}
            className={cx("uir-callout__title", classNames?.title)}
          >
            {title}
          </Text>
        ) : null}
        {isRenderable(children) ? (
          <Text as="div" className={cx("uir-callout__body", classNames?.body)}>
            {children}
          </Text>
        ) : null}
        {isRenderable(actions) ? (
          <div className={cx("uir-callout__actions", classNames?.actions)}>{actions}</div>
        ) : null}
      </div>
    </div>
  );
});
