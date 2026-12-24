/**
 * StepCards: how something works, in numbered cards. Built on `List`, `Tile` and
 * `Text`.
 *
 * For explaining a process. `Stepper` is the control for moving through one.
 */

import { forwardRef } from "react";
import { cx, isRenderable, useDefaultProps } from "../../internal";
import { List } from "../list";
import { Text } from "../text";
import { Tile } from "../tile";
import type { StepCardsProps } from "./step-cards.types";

/**
 * Numbered cards that explain how something works.
 *
 * **Use when** describing three or four steps on a page to read.
 *
 * **Use instead:** `Stepper` for progress through a task, `FeatureList` when order does not
 * matter.
 *
 * @example
 * ```tsx
 * import { StepCards } from "uireload/components/step-cards";
 *
 * <StepCards
 *   items={[
 *     { title: "Create a project", description: "Give it a name." },
 *     { title: "Add the tasks", description: "Or import a spreadsheet." },
 *     { title: "Invite the team", description: "By email or by link." },
 *   ]}
 * />;
 * ```
 */
export const StepCards = forwardRef<HTMLOListElement, StepCardsProps>(
  function StepCards(inProps, ref) {
    const {
      items,
      columns = 3,
      start = 1,
      tone = "primary",
      elevation,
      titleAs = "h3",
      className,
      classNames,
      ...rest
    } = useDefaultProps("StepCards", inProps);

    return (
      <List
        {...rest}
        {...(start === 1 ? undefined : { start })}
        as="ol"
        ref={ref}
        marker="none"
        disablePadding
        // Safari drops the list role from a list with no markers, so it is stated.
        role="list"
        className={cx("uir-step-cards", classNames?.root, className)}
        data-columns={columns}
        data-tone={tone}
      >
        {items.map((item, index) => (
          <Tile
            key={item.id ?? index}
            as="li"
            fullHeight
            elevation={elevation}
            className={cx("uir-step-cards__item", classNames?.item)}
            classNames={{ body: cx("uir-step-cards__body", classNames?.body) }}
          >
            {/* Decorative: the ordered list already says which step this is. */}
            <div className={cx("uir-step-cards__marker", classNames?.marker)} aria-hidden="true">
              <Text as="span" className={cx("uir-step-cards__number", classNames?.number)}>
                {String(start + index).padStart(2, "0")}
              </Text>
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
      </List>
    );
  }
);
