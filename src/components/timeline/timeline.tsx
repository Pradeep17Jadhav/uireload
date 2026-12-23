/**
 * Timeline: events in order along a line. Built on `List`, `Avatar` and `Text`.
 */

import { forwardRef } from "react";
import { cx, isRenderable, useTranslator, useDefaultProps } from "../../internal";
import { Avatar } from "../avatar";
import { List, ListItem } from "../list";
import { Text } from "../text";
import type { TimelineProps } from "./timeline.types";

/**
 * Events in order, each with a marker, a time and what happened.
 *
 * **Use when** showing history: activity on an order, the versions of a product, the plan of a project.
 *
 * **Use instead:** `Stepper` for the steps of a task in progress, `NotificationList` for messages to act
 * on.
 *
 * **Note:** items are data, in the order you want them. Give each a `dateTime` when you know it.
 *
 * @example
 * ```tsx
 * import { Timeline } from "uireload/components/timeline";
 *
 * <Timeline
 *   label="Order history"
 *   items={[
 *     { title: "Delivered", time: "Today, 14:30", dateTime: "2026-03-15T14:30", state: "current" },
 *     { title: "Shipped", time: "Yesterday", dateTime: "2026-03-14" },
 *     { title: "Ordered", time: "12 March", dateTime: "2026-03-12" },
 *   ]}
 * />;
 * ```
 */
export const Timeline = forwardRef<HTMLElement, TimelineProps>(function Timeline(inProps, ref) {
  const {
    items,
    label,
    layout = "start",
    tone = "primary",
    size = "md",
    titleAs = "div",
    messages,
    className,
    classNames,
    ...rest
  } = useDefaultProps("Timeline", inProps);
  const t = useTranslator(messages);

  return (
    <List
      aria-label={label}
      {...rest}
      ref={ref}
      as="ol"
      disablePadding
      // Safari drops the list role from a list with no markers, so it is stated.
      role="list"
      className={cx("uir-timeline", classNames?.root, className)}
      data-layout={layout}
      data-size={size}
    >
      {items.map((item, index) => {
        const state = item.state ?? "done";
        const time = isRenderable(item.time) ? (
          <Text
            as="time"
            tone="muted"
            {...{ dateTime: item.dateTime }}
            className={cx("uir-timeline__time", classNames?.time)}
          >
            {item.time}
          </Text>
        ) : null;
        return (
          <ListItem
            key={item.id ?? index}
            disablePadding
            aria-current={state === "current" ? "step" : undefined}
            className={cx("uir-timeline__item", classNames?.item)}
            data-state={state}
            data-tone={item.tone ?? tone}
          >
            <div className={cx("uir-timeline__rail", classNames?.rail)}>
              {isRenderable(item.marker) ? (
                item.marker
              ) : (
                <Avatar
                  aria-hidden="true"
                  tone={item.tone ?? tone}
                  className={cx("uir-timeline__marker", classNames?.marker)}
                  data-dot={isRenderable(item.icon) ? undefined : ""}
                >
                  {item.icon ?? <span />}
                </Avatar>
              )}
            </div>
            <div className={cx("uir-timeline__copy", classNames?.copy)}>
              <div className={cx("uir-timeline__heading", classNames?.heading)}>
                <Text
                  as={titleAs}
                  variant="h5"
                  className={cx("uir-timeline__title", classNames?.title)}
                >
                  {item.title}
                  {state === "upcoming" ? (
                    <span className="uir-visually-hidden">{` ${t("timeline.upcoming")}`}</span>
                  ) : null}
                </Text>
                {item.badge}
                {time}
              </div>
              {isRenderable(item.description) ? (
                <Text
                  as="div"
                  tone="muted"
                  className={cx("uir-timeline__description", classNames?.description)}
                >
                  {item.description}
                </Text>
              ) : null}
              {isRenderable(item.content) ? (
                <div className={cx("uir-timeline__content", classNames?.content)}>
                  {item.content}
                </div>
              ) : null}
            </div>
          </ListItem>
        );
      })}
    </List>
  );
});
