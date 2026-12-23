/**
 * UserMenu: the picture of the signed-in user, and what they can do with their account. Built on `Avatar`,
 * `Button`, `Popover` and `List`.
 *
 * The panel holds a name, links and any control, so it is a popover with a list in it. A `role="menu"` may
 * hold menu items and nothing else.
 */

import { forwardRef, useCallback, useRef } from "react";
import {
  composeRefs,
  cx,
  glyph,
  isRenderable,
  useTranslator,
  useControllableState,
  useDefaultProps,
} from "../../internal";
import { Avatar } from "../avatar";
import { Button } from "../button";
import { List, ListItem, ListItemButton, ListItemIcon, ListItemText } from "../list";
import { Popover } from "../popover";
import { Text } from "../text";
import type { UserMenuItem, UserMenuProps } from "./user-menu.types";

/** The first letter of the first and last word, whatever the script. */
function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/);
  const letters = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  return letters.map((word) => Array.from(word ?? "")[0] ?? "").join("");
}

/**
 * The signed-in user's picture, which opens their account links and "Sign out".
 *
 * **Use when** an app has accounts, at the end of its top bar.
 *
 * **Use instead:** `Menu` for actions on something else than the account.
 *
 * **Note:** "Sign out" is only shown when `onSignOut` is set.
 *
 * @example
 * ```tsx
 * import { UserMenu } from "uireload/components/user-menu";
 *
 * <UserMenu
 *   user={{ name: "Asha Rao", detail: "asha@example.com" }}
 *   items={[
 *     { id: "profile", label: "Your profile", href: "/profile" },
 *     { id: "billing", label: "Billing", href: "/billing" },
 *   ]}
 *   onSignOut={() => location.assign("/sign-out")}
 * />;
 * ```
 */
export const UserMenu = forwardRef<HTMLButtonElement, UserMenuProps>(
  function UserMenu(inProps, ref) {
    const {
      user,
      items = [],
      children,
      onSignOut,
      signOutLabel,
      footer,
      showName = false,
      size = "md",
      align = "end",
      open: openProp,
      defaultOpen = false,
      onOpenChange,
      onAction,
      linkComponent = "a",
      messages,
      className,
      classNames,
      onClick,
      ...rest
    } = useDefaultProps("UserMenu", inProps);
    const t = useTranslator(messages);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const [open, setOpen] = useControllableState<boolean>({
      value: openProp,
      defaultValue: defaultOpen,
      onChange: onOpenChange,
    });

    /* The panel is at the end of the document, so the keyboard has to be taken there. */
    const enterPanel = useCallback((panel: HTMLDivElement | null) => {
      panel
        ?.querySelector<HTMLElement>("a[href], button:not(:disabled), input:not(:disabled)")
        ?.focus({ preventScroll: true });
    }, []);

    const close = (): void => {
      setOpen(false);
      buttonRef.current?.focus({ preventScroll: true });
    };

    const row = (item: UserMenuItem) => (
      <ListItem
        key={item.id}
        disablePadding
        className="uir-user-menu__row"
        data-group={item.startsGroup ? "" : undefined}
      >
        <ListItemButton
          {...(item.href === undefined || item.disabled
            ? {}
            : { as: linkComponent, href: item.href })}
          disabled={item.disabled}
          className={cx("uir-user-menu__item", classNames?.item)}
          data-tone={item.tone}
          onClick={() => {
            item.onSelect?.();
            onAction?.(item.id);
            close();
          }}
        >
          {isRenderable(item.icon) ? <ListItemIcon>{item.icon}</ListItemIcon> : null}
          <ListItemText primary={item.label} secondary={item.description} />
          {item.badge}
        </ListItemButton>
      </ListItem>
    );
    const rows = [...items];
    const picture = {
      src: user.src,
      initials: user.initials ?? initialsOf(user.name),
      alt: "",
    };

    const avatar = (
      <Avatar
        {...picture}
        size={size === "lg" ? "md" : "sm"}
        className={cx("uir-user-menu__avatar", classNames?.avatar)}
      />
    );

    return (
      <>
        <Button
          {...rest}
          ref={composeRefs(buttonRef, ref)}
          variant="ghost"
          size={size}
          aria-label={rest["aria-label"] ?? t("userMenu.label", { name: user.name })}
          aria-haspopup="dialog"
          aria-expanded={open}
          className={cx("uir-user-menu", classNames?.root, className)}
          data-size={size}
          data-named={showName ? "" : undefined}
          startIcon={showName ? avatar : undefined}
          endIcon={showName ? glyph("chevron-down") : undefined}
          onClick={(event) => {
            onClick?.(event);
            if (!event.defaultPrevented) setOpen(!open);
          }}
        >
          {showName ? (
            <span className={cx("uir-user-menu__name", classNames?.name)}>{user.name}</span>
          ) : (
            avatar
          )}
        </Button>
        <Popover
          ref={enterPanel}
          open={open}
          onOpenChange={setOpen}
          anchor={buttonRef}
          align={align}
          label={t("userMenu.panel")}
          className={cx("uir-user-menu__panel", classNames?.panel)}
          onBlur={(event) => {
            /* Tabbing out of the panel is leaving it. A click outside is the popover's to handle. */
            const next = event.relatedTarget;
            if (next === null || next === buttonRef.current) return;
            if (!event.currentTarget.contains(next)) setOpen(false);
          }}
        >
          <div className={cx("uir-user-menu__header", classNames?.header)}>
            <Avatar {...picture} size="lg" />
            <div className="uir-user-menu__who">
              <Text
                as="div"
                className={cx("uir-user-menu__header-name", classNames?.["header-name"])}
              >
                {user.name}
              </Text>
              {isRenderable(user.detail) ? (
                <Text
                  as="div"
                  tone="muted"
                  className={cx("uir-user-menu__detail", classNames?.detail)}
                >
                  {user.detail}
                </Text>
              ) : null}
            </div>
          </div>
          {rows.length > 0 ? (
            <List role="list" className={cx("uir-user-menu__list", classNames?.list)}>
              {rows.map(row)}
            </List>
          ) : null}
          {isRenderable(children) ? (
            <div className={cx("uir-user-menu__content", classNames?.content)}>{children}</div>
          ) : null}
          {onSignOut === undefined ? null : (
            <List role="list" className={cx("uir-user-menu__list", classNames?.list)}>
              {row({
                id: "sign-out",
                label: signOutLabel ?? t("userMenu.signOut"),
                icon: glyph("sign-out", "uir-user-menu__sign-out"),
                onSelect: onSignOut,
              })}
            </List>
          )}
          {isRenderable(footer) ? (
            <Text as="div" tone="muted" className={cx("uir-user-menu__footer", classNames?.footer)}>
              {footer}
            </Text>
          ) : null}
        </Popover>
      </>
    );
  }
);
