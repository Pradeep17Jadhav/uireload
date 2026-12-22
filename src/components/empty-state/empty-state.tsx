/**
 * EmptyState: what to show where content would be, when there is none. Built on `Avatar` and `Text`.
 */

import { forwardRef } from "react";
import { cx, isRenderable, useDefaultProps } from "../../internal";
import { Avatar } from "../avatar";
import { Text } from "../text";
import type { EmptyStateProps } from "./empty-state.types";

/**
 * An icon, a title, a reason and one way out, in the place of missing content.
 *
 * **Use when** a list, table, search or inbox has nothing to show, or could not load.
 *
 * **Use instead:** `Alert` for a message beside content that is there, `Skeleton` while loading.
 *
 * **Note:** set `announce` when it replaces results the user was waiting for, so that a screen
 * reader hears that there are none.
 *
 * @example
 * ```tsx
 * import { Button } from "uireload/components/button";
 * import { EmptyState } from "uireload/components/empty-state";
 * import InboxFilled from "uireload/icons/InboxFilled";
 *
 * <EmptyState
 *   icon={<InboxFilled />}
 *   title="No invoices yet"
 *   description="Invoices you send will show up here."
 *   actions={<Button variant="solid">New invoice</Button>}
 * />;
 * ```
 */
export const EmptyState = forwardRef<HTMLDivElement, EmptyStateProps>(
  function EmptyState(inProps, ref) {
    const {
      title,
      description,
      icon,
      media,
      actions,
      children,
      variant = "ghost",
      tone = "neutral",
      size = "md",
      align = "center",
      layout = "stacked",
      titleAs = "h3",
      announce = false,
      className,
      classNames,
      ...rest
    } = useDefaultProps("EmptyState", inProps);

    return (
      <div
        role={announce ? "status" : undefined}
        {...rest}
        ref={ref}
        className={cx("uir-empty-state", classNames?.root, className)}
        data-variant={variant}
        data-size={size}
        data-align={align}
        data-layout={layout}
      >
        {isRenderable(media) ? (
          <div className={cx("uir-empty-state__media", classNames?.media)}>{media}</div>
        ) : isRenderable(icon) ? (
          <Avatar
            aria-hidden="true"
            variant="rounded"
            size="lg"
            tone={tone}
            className={cx("uir-empty-state__icon", classNames?.icon)}
          >
            {icon}
          </Avatar>
        ) : null}
        <div className={cx("uir-empty-state__copy", classNames?.copy)}>
          <Text
            as={titleAs}
            variant="h4"
            className={cx("uir-empty-state__title", classNames?.title)}
          >
            {title}
          </Text>
          {isRenderable(description) ? (
            <Text
              as="div"
              tone="muted"
              className={cx("uir-empty-state__description", classNames?.description)}
            >
              {description}
            </Text>
          ) : null}
          {isRenderable(children) ? (
            <div className={cx("uir-empty-state__content", classNames?.content)}>{children}</div>
          ) : null}
          {isRenderable(actions) ? (
            <div className={cx("uir-empty-state__actions", classNames?.actions)}>{actions}</div>
          ) : null}
        </div>
      </div>
    );
  }
);
