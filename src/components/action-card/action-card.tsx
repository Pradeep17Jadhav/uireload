/**
 * ActionCard: a card that leads somewhere or does one thing. Built on `Tile`, `Text` and `Link`.
 *
 * Only the title is the link. A stretched hit area makes the whole card clickable, so a screen reader
 * hears a short name instead of every word on the card, and the card can hold a second control.
 */

import { forwardRef } from "react";
import { cx, glyph, isRenderable, useDefaultProps } from "../../internal";
import { Link } from "../link";
import { Text } from "../text";
import { Tile } from "../tile";
import type { ActionCardProps } from "./action-card.types";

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
      titleAs = "h3",
      className,
      classNames,
      ...rest
    } = useDefaultProps("ActionCard", inProps);

    const linkClass = cx("uir-action-card__link", classNames?.link);

    return (
      <Tile
        {...rest}
        ref={ref}
        tone={tone}
        fullHeight
        className={cx("uir-action-card", classNames?.root, className)}
        classNames={{ body: cx("uir-action-card__body", classNames?.body) }}
        data-orientation={orientation}
      >
        {isRenderable(icon) ? (
          <span className={cx("uir-action-card__icon", classNames?.icon)} aria-hidden="true">
            {icon}
          </span>
        ) : null}
        <div className={cx("uir-action-card__copy", classNames?.copy)}>
          <Text
            as={titleAs}
            variant="h4"
            className={cx("uir-action-card__title", classNames?.title)}
          >
            {href === undefined ? (
              <button type="button" className={linkClass} onClick={onClick}>
                {title}
              </button>
            ) : (
              <Link
                as={linkComponent}
                href={href}
                target={target}
                rel={rel}
                onClick={onClick}
                underline="none"
                tone="neutral"
                className={linkClass}
              >
                {title}
              </Link>
            )}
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
