/**
 * ActionCard: a card that leads somewhere or does one thing. Built on `Tile`, `Avatar`,
 * `Text` and `Link`.
 *
 * Only the title is the link. A stretched hit area makes the whole card clickable, so a screen reader
 * hears a short name instead of every word on the card, and the card can hold a second control.
 */

import { forwardRef } from "react";
import { cx, glyph, isRenderable, useDefaultProps } from "../../internal";
import { Avatar } from "../avatar";
import { Link } from "../link";
import { Text } from "../text";
import { Tile } from "../tile";
import type { ActionCardProps } from "./action-card.types";

/**
 * A card with an icon, title and description that is one link or one action.
 *
 * **Use when** sending people to a guide, a tool or a next step.
 *
 * **Use instead:** `Tile` for a card with other content or several controls, `Button` for a
 * plain action.
 *
 * **Note:** Pass `href` for a link, or only `onClick` for an action. Do not put other controls
 * inside.
 *
 * @example
 * ```tsx
 * import { ActionCard } from "uireload/components/action-card";
 *
 * <ActionCard title="Read the setup guide" description="Takes two minutes." href="/guide" />;
 * ```
 */
export const ActionCard = forwardRef<HTMLElement, ActionCardProps>(
  function ActionCard(inProps, ref) {
    const {
      title,
      description,
      icon,
      children,
      href,
      target,
      rel,
      onClick,
      linkComponent,
      orientation = "horizontal",
      arrow = true,
      tone = "primary",
      elevation,
      titleAs = "h3",
      className,
      classNames,
      ...rest
    } = useDefaultProps("ActionCard", inProps);

    const isButton = href === undefined;

    return (
      <Tile
        {...rest}
        ref={ref}
        tone={tone}
        elevation={elevation}
        fullHeight
        className={cx("uir-action-card", classNames?.root, className)}
        classNames={{ body: cx("uir-action-card__body", classNames?.body) }}
        data-orientation={orientation}
      >
        {isRenderable(icon) ? (
          <Avatar
            aria-hidden="true"
            variant="rounded"
            size="lg"
            tone={tone}
            className={cx("uir-action-card__icon", classNames?.icon)}
          >
            {icon}
          </Avatar>
        ) : null}
        <div className={cx("uir-action-card__copy", classNames?.copy)}>
          <Text
            as={titleAs}
            variant="h4"
            className={cx("uir-action-card__title", classNames?.title)}
          >
            {/* A link needs somewhere to go. Without one this is an action, so a button. */}
            <Link
              as={isButton ? "button" : linkComponent}
              type={isButton ? "button" : undefined}
              href={href}
              target={target}
              rel={rel}
              onClick={onClick}
              underline="none"
              tone="neutral"
              className={cx("uir-action-card__link", classNames?.link)}
            >
              {title}
            </Link>
          </Text>
          {isRenderable(description) ? (
            <Text
              as="div"
              tone="muted"
              className={cx("uir-action-card__description", classNames?.description)}
            >
              {description}
            </Text>
          ) : null}
          {isRenderable(children) ? (
            <div className={cx("uir-action-card__content", classNames?.content)}>{children}</div>
          ) : null}
        </div>
        {arrow ? glyph("arrow-corner", cx("uir-action-card__arrow", classNames?.arrow)) : null}
      </Tile>
    );
  }
);
