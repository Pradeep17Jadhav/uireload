/**
 * NotificationList: messages for the user, read or not. Built on `List`, `Avatar`, `Badge`, `Button`,
 * `IconButton`, `Skeleton` and `EmptyState`.
 */

import { forwardRef, useEffect, useRef, type CSSProperties } from "react";
import {
  composeRefs,
  cssLength,
  cx,
  glyph,
  isRenderable,
  useTranslator,
  useDefaultProps,
  useSafeId,
} from "../../internal";
import { Avatar } from "../avatar";
import { Badge } from "../badge";
import { Button } from "../button";
import { EmptyState } from "../empty-state";
import { IconButton } from "../icon-button";
import { List, ListItem, ListItemButton, ListSubheader } from "../list";
import { Skeleton } from "../skeleton";
import { Text } from "../text";
import type { NotificationItem, NotificationListProps } from "./notification-list.types";

/**
 * A list of notifications: what happened, when, and whether it was read.
 *
 * **Use when** an app keeps messages for people to come back to, on a page or in a `Popover`.
 *
 * **Use instead:** `Toast` for a message that goes away, `Alert` for one about the page itself, `Timeline`
 * for a history nobody has to act on.
 *
 * **Note:** the list does not change `items`. Do that in `onRead`, `onReadAll` and `onDismiss`.
 *
 * @example
 * ```tsx
 * import { NotificationList } from "uireload/components/notification-list";
 *
 * <NotificationList
 *   items={[
 *     { id: "1", title: "Invoice 1042 was paid", time: "5 minutes ago", unread: true },
 *     { id: "2", title: "Your export is ready", time: "Yesterday", href: "/exports/7" },
 *   ]}
 *   onRead={(id) => fetch(`/notifications/${id}/read`, { method: "POST" })}
 * />;
 * ```
 */
export const NotificationList = forwardRef<HTMLElement, NotificationListProps>(
  function NotificationList(inProps, ref) {
    const {
      items,
      title,
      titleAs = "h2",
      headerActions,
      onRead,
      onReadAll,
      onDismiss,
      onSelect,
      loading = false,
      emptyState,
      footer,
      maxHeight,
      linkComponent = "a",
      messages,
      className,
      classNames,
      style,
      ...rest
    } = useDefaultProps("NotificationList", inProps);
    const t = useTranslator(messages);
    const titleId = useSafeId("uir-notifications");
    const rootRef = useRef<HTMLElement>(null);
    const unread = items.filter((item) => item.unread === true).length;

    /*
     * The button that was pressed is gone with its notification, or once it is read. Focus goes to the same
     * place in the list, so that the next one can be handled, and to the list itself when it is empty.
     */
    const lost = useRef<number | null>(null);
    useEffect(() => {
      const index = lost.current;
      lost.current = null;
      const root = rootRef.current;
      if (index === null || root === null) return;
      const focused = root.ownerDocument.activeElement;
      if (focused !== null && focused !== root.ownerDocument.body) return;
      const rows = root.querySelectorAll<HTMLElement>(".uir-notification-list__item");
      const row = rows[Math.min(index, rows.length - 1)];
      const target = row?.querySelector<HTMLElement>("a[href], button:not(:disabled)") ?? root;
      target.focus({ preventScroll: true });
    }, [items]);

    const press = (item: NotificationItem): void => {
      item.onSelect?.();
      onSelect?.(item.id);
      if (item.unread === true) onRead?.(item.id);
    };

    const renderItem = (item: NotificationItem, index: number) => {
      const isNew = item.unread === true;
      const pressable =
        item.href !== undefined || item.onSelect !== undefined || onSelect !== undefined;
      const itemId = `${titleId}-${index}`;
      const body = (
        <>
          {isRenderable(item.media) || isRenderable(item.icon) ? (
            <span className={cx("uir-notification-list__media", classNames?.media)}>
              {item.media ?? (
                <Avatar aria-hidden="true" size="sm" tone={item.tone ?? "neutral"}>
                  {item.icon}
                </Avatar>
              )}
            </span>
          ) : null}
          <span className={cx("uir-notification-list__copy", classNames?.copy)}>
            <Text
              as="span"
              id={itemId}
              className={cx("uir-notification-list__item-title", classNames?.["item-title"])}
            >
              {isNew ? (
                <span className="uir-visually-hidden">{`${t("notificationList.unread")} `}</span>
              ) : null}
              {item.title}
            </Text>
            {isRenderable(item.description) ? (
              <Text
                as="span"
                tone="muted"
                className={cx("uir-notification-list__description", classNames?.description)}
              >
                {item.description}
              </Text>
            ) : null}
            {isRenderable(item.time) ? (
              <Text
                as="time"
                tone="muted"
                {...{ dateTime: item.dateTime }}
                className={cx("uir-notification-list__time", classNames?.time)}
              >
                {item.time}
              </Text>
            ) : null}
          </span>
        </>
      );

      return (
        <ListItem
          key={item.id}
          disablePadding
          className={cx("uir-notification-list__item", classNames?.item)}
          data-unread={isNew ? "" : undefined}
        >
          <div className="uir-notification-list__row">
            {pressable ? (
              <ListItemButton
                {...(item.href === undefined
                  ? {}
                  : { as: linkComponent, href: item.href, target: item.target, rel: item.rel })}
                className="uir-notification-list__main"
                onClick={() => press(item)}
              >
                {body}
              </ListItemButton>
            ) : (
              <div className="uir-notification-list__main">{body}</div>
            )}
            <div className="uir-notification-list__tools">
              {isNew && onRead !== undefined ? (
                <IconButton
                  variant="ghost"
                  size="sm"
                  aria-label={t("notificationList.read")}
                  aria-describedby={itemId}
                  title={t("notificationList.read")}
                  onClick={() => {
                    lost.current = index;
                    onRead(item.id);
                  }}
                >
                  {glyph("check")}
                </IconButton>
              ) : null}
              {onDismiss === undefined ? null : (
                <IconButton
                  variant="ghost"
                  size="sm"
                  aria-label={t("notificationList.dismiss")}
                  aria-describedby={itemId}
                  title={t("notificationList.dismiss")}
                  onClick={() => {
                    lost.current = index;
                    onDismiss(item.id);
                  }}
                >
                  {glyph("close")}
                </IconButton>
              )}
            </div>
          </div>
          {isRenderable(item.actions) ? (
            <div className={cx("uir-notification-list__actions", classNames?.actions)}>
              {item.actions}
            </div>
          ) : null}
        </ListItem>
      );
    };

    return (
      <section
        aria-labelledby={rest["aria-label"] === undefined ? titleId : undefined}
        tabIndex={-1}
        {...rest}
        ref={composeRefs(rootRef, ref)}
        aria-busy={loading || undefined}
        className={cx("uir-notification-list", classNames?.root, className)}
        style={
          { "--uir-notification-list-max-height": cssLength(maxHeight), ...style } as CSSProperties
        }
        data-scroll={maxHeight === undefined ? undefined : ""}
      >
        <div className={cx("uir-notification-list__header", classNames?.header)}>
          <Text
            as={titleAs}
            variant="h5"
            id={titleId}
            className={cx("uir-notification-list__title", classNames?.title)}
          >
            {title ?? t("notificationList.title")}
          </Text>
          {unread > 0 ? (
            <Badge
              content={unread}
              tone="primary"
              label={
                unread === 1
                  ? t("notificationList.countOne")
                  : t("notificationList.count", { count: unread })
              }
            />
          ) : null}
          <div className="uir-notification-list__header-actions">
            {onReadAll === undefined ? null : (
              <Button variant="ghost" size="sm" disabled={unread === 0} onClick={onReadAll}>
                {t("notificationList.readAll")}
              </Button>
            )}
            {headerActions}
          </div>
        </div>
        {loading ? (
          <div className="uir-notification-list__loading">
            <span role="status" className="uir-visually-hidden">
              {t("common.loading")}
            </span>
            <Skeleton aria-hidden="true" lines={2} />
            <Skeleton aria-hidden="true" lines={2} />
            <Skeleton aria-hidden="true" lines={2} />
          </div>
        ) : items.length === 0 ? (
          (emptyState ?? (
            <EmptyState
              size="sm"
              title={t("notificationList.empty")}
              description={t("notificationList.emptyHint")}
            />
          ))
        ) : (
          <List
            role="list"
            disablePadding
            aria-labelledby={titleId}
            className={cx("uir-notification-list__list", classNames?.list)}
          >
            {items.flatMap((item, index) => {
              const row = renderItem(item, index);
              if (item.group === undefined || item.group === items[index - 1]?.group) return [row];
              return [
                <ListSubheader
                  key={`group-${item.id}`}
                  sticky
                  className={cx("uir-notification-list__group", classNames?.group)}
                >
                  {item.group}
                </ListSubheader>,
                row,
              ];
            })}
          </List>
        )}
        {isRenderable(footer) ? (
          <div className={cx("uir-notification-list__footer", classNames?.footer)}>{footer}</div>
        ) : null}
      </section>
    );
  }
);
