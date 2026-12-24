/** Badge: a count or a dot, alone or on the corner of something else. */

import { forwardRef } from "react";
import { isRenderable, partProps, useDefaultProps } from "../../internal";
import type { BadgeProps } from "./badge.types";

/**
 * A count, a short word or a dot, on its own or on the corner of another element.
 *
 * **Use when** an icon, avatar or menu item needs to show how many things are waiting.
 *
 * **Use instead:** `Chip` for a status or tag that is content in its own right, or can be removed.
 *
 * **Note:** pass `label` when the number alone does not say what it counts. A `dot` without one is
 * decorative and is not read out.
 *
 * @example
 * ```tsx
 * import { Badge } from "uireload/components/badge";
 * import { IconButton } from "uireload/components/icon-button";
 * import MailFilled from "uireload/icons/MailFilled";
 *
 * <Badge content={3} label="3 unread messages">
 *   <IconButton aria-label="Inbox">
 *     <MailFilled />
 *   </IconButton>
 * </Badge>;
 * ```
 */
export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge(inProps, ref) {
  const {
    children,
    content,
    dot = false,
    max = 99,
    showZero = false,
    hidden = false,
    tone = "danger",
    variant = "solid",
    size = "md",
    shape = "pill",
    placement = "top-end",
    overlap = "rectangular",
    ring = true,
    pulse = false,
    label,
    classNames,
    slotProps,
    className,
    style,
    ...rest
  } = useDefaultProps("Badge", inProps);

  const anchored = isRenderable(children);
  const text = typeof content === "number" && content > max ? `${max}+` : content;
  const empty = !dot && (!isRenderable(content) || (content === 0 && !showZero));

  return (
    <span
      {...rest}
      {...partProps("root", "uir-badge", classNames, slotProps, className)}
      style={{ ...slotProps?.root?.style, ...style }}
      ref={ref}
      data-standalone={anchored ? undefined : ""}
      data-placement={anchored ? placement : undefined}
      data-overlap={anchored ? overlap : undefined}
    >
      {children}
      {hidden || empty ? null : (
        /* The tone is on the mark, not the root, so that it never recolours the content. */
        <span
          {...partProps("mark", "uir-badge__mark", classNames, slotProps)}
          data-tone={tone}
          data-variant={variant}
          data-size={size}
          data-shape={shape}
          data-dot={dot ? "" : undefined}
          data-ring={anchored && ring ? "" : undefined}
          data-pulse={pulse ? "" : undefined}
        >
          {label === undefined ? null : <span className="uir-visually-hidden">{label}</span>}
          {dot ? null : <bdi aria-hidden={label === undefined ? undefined : "true"}>{text}</bdi>}
        </span>
      )}
    </span>
  );
});
