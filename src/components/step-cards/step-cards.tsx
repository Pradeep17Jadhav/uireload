/**
 * StepCards: how something works, in numbered cards. Built on `Tile` and `Text`.
 *
 * For explaining a process. `Stepper` is the control for moving through one.
 */

import { forwardRef } from "react";
import { cx, isRenderable, useDefaultProps } from "../../internal";
import { Text } from "../text";
import { Tile } from "../tile";
import type { StepCardsProps } from "./step-cards.types";

export const StepCards = forwardRef<HTMLOListElement, StepCardsProps>(
  function StepCards(inProps, ref) {
    const {
      items,
      columns = 3,
      start = 1,
      tone = "primary",
      titleAs = "h3",
      className,
      classNames,
      ...rest
    } = useDefaultProps("StepCards", inProps);

    return (
      <ol
        {...rest}
        ref={ref}
        // Safari drops the list role from a list with no markers, so it is stated.
        role="list"
        start={start === 1 ? undefined : start}
        className={cx("uir-step-cards", classNames?.root, className)}
        data-columns={columns}
        data-tone={tone}
      >
        {items.map((item, index) => (
          <Tile
            key={item.id ?? index}
            as="li"
            fullHeight
            className={cx("uir-step-cards__item", classNames?.item)}
            classNames={{ body: cx("uir-step-cards__body", classNames?.body) }}
          >
            {/* Decorative: the ordered list already says which step this is. */}
            <div className={cx("uir-step-cards__marker", classNames?.marker)} aria-hidden="true">
              <span className={cx("uir-step-cards__number", classNames?.number)}>
                {String(start + index).padStart(2, "0")}
              </span>
              {isRenderable(item.icon) ? (
                <span className={cx("uir-step-cards__icon", classNames?.icon)}>{item.icon}</span>
              ) : null}
            </div>
            <Text
              as={titleAs}
              variant="h4"
              className={cx("uir-step-cards__title", classNames?.title)}
            >
              {item.title}
            </Text>
            {isRenderable(item.description) ? (
              <Text
                as="div"
                tone="muted"
                className={cx("uir-step-cards__description", classNames?.description)}
              >
                {item.description}
              </Text>
            ) : null}
          </Tile>
        ))}
      </ol>
    );
  }
);
