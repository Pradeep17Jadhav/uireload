/** BottomNav: the main destinations of an app on a phone, within reach of a thumb. */

import { forwardRef, useRef } from "react";
import {
  cx,
  composeRefs,
  isRenderable,
  useSlidingMark,
  useTranslator,
  useControllableState,
  useDefaultProps,
} from "../../internal";
import type { BottomNavProps } from "./bottom-nav.types";

/**
 * A bar at the bottom of the screen with the three to five main places of an app.
 *
 * **Use when** an app is used on a phone and people switch between a few places all the time.
 *
 * **Use instead:** `SideNav` on a wide screen or for more places, `TabBar` for parts of one page.
 *
 * **Note:** `fixed` covers the end of the page. Leave room for it with padding of the same height.
 *
 * @example
 * ```tsx
 * import { BottomNav } from "uireload/components/bottom-nav";
 * import HomeOutlined from "uireload/icons/HomeOutlined";
 * import PersonOutlined from "uireload/icons/PersonOutlined";
 * import Search from "uireload/icons/Search";
 *
 * <BottomNav
 *   current="home"
 *   items={[
 *     { id: "home", label: "Home", icon: <HomeOutlined />, href: "/" },
 *     { id: "search", label: "Search", icon: <Search />, href: "/search" },
 *     { id: "you", label: "You", icon: <PersonOutlined />, href: "/you" },
 *   ]}
 * />;
 * ```
 */
export const BottomNav = forwardRef<HTMLElement, BottomNavProps>(function BottomNav(inProps, ref) {
  const {
    items,
    current: currentProp,
    defaultCurrent,
    onNavigate,
    label,
    labels = "always",
    position = "fixed",
    variant = "soft",
    tone = "primary",
    inline = false,
    linkComponent: LinkComponent = "a",
    messages,
    className,
    classNames,
    ...rest
  } = useDefaultProps("BottomNav", inProps);
  const t = useTranslator(messages);
  const [current, setCurrent] = useControllableState<string | undefined>({
    value: currentProp,
    defaultValue: defaultCurrent,
  });

  const navRef = useRef<HTMLElement | null>(null);
  useSlidingMark({
    container: navRef,
    selector: "[aria-current] .uir-bottom-nav__icon",
    pseudo: "::before",
    current,
  });

  return (
    <nav
      aria-label={label ?? (rest["aria-labelledby"] ? undefined : t("common.mainNavigation"))}
      {...rest}
      ref={composeRefs(navRef, ref)}
      className={cx("uir-bottom-nav", classNames?.root, className)}
      data-position={position}
      data-labels={labels}
      data-variant={variant}
      data-tone={tone}
      data-inline={inline ? "" : undefined}
    >
      {/* Safari drops the list role from a list with no markers, so it is stated. */}
      <ul role="list" className={cx("uir-bottom-nav__list", classNames?.list)}>
        {items.map((item) => {
          const isAction = item.onSelect !== undefined;
          const here = !isAction && item.id === current;
          const marked = item.badge === true || isRenderable(item.badge);
          const Element =
            item.href === undefined || isAction || item.disabled ? "button" : LinkComponent;
          const target =
            Element === "button"
              ? { type: "button" as const, disabled: item.disabled }
              : { href: item.href };
          return (
            <li key={item.id} className={cx("uir-bottom-nav__item", classNames?.item)}>
              <Element
                {...target}
                className={cx("uir-bottom-nav__link", classNames?.link)}
                aria-current={here ? "page" : undefined}
                aria-expanded={isAction ? item.expanded : undefined}
                aria-haspopup={isAction && item.expanded !== undefined ? "dialog" : undefined}
                onClick={() => {
                  if (item.onSelect !== undefined) {
                    item.onSelect();
                    return;
                  }
                  if (!here) setCurrent(item.id);
                  onNavigate?.(item.id);
                }}
              >
                <span
                  className={cx("uir-bottom-nav__icon", classNames?.icon)}
                  aria-hidden={marked && item.badgeLabel === undefined ? undefined : true}
                >
                  {here ? (item.currentIcon ?? item.icon) : item.icon}
                  {marked ? (
                    <span
                      className={cx("uir-bottom-nav__badge", classNames?.badge)}
                      data-dot={item.badge === true ? "" : undefined}
                    >
                      {item.badge === true ? null : item.badge}
                    </span>
                  ) : null}
                </span>
                <span
                  className={cx(
                    "uir-bottom-nav__label",
                    (labels === "never" || (labels === "current" && !here)) &&
                      "uir-visually-hidden",
                    classNames?.label
                  )}
                >
                  {item.label}
                </span>
                {marked && item.badgeLabel !== undefined ? (
                  <span className="uir-visually-hidden">{` ${item.badgeLabel}`}</span>
                ) : null}
              </Element>
            </li>
          );
        })}
      </ul>
    </nav>
  );
});
