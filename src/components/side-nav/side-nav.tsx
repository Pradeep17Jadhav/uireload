/** SideNav: the main sections of an app down the side, with groups, nesting and an icon-only mode. */

import {
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import {
  composeRefs,
  cx,
  glyph,
  idPart,
  isRenderable,
  partProps,
  Portal,
  readDirection,
  useSlidingMark,
  useTranslator,
  useControllableState,
  useDefaultProps,
  useSafeId,
} from "../../internal";
import { Popover } from "../popover";
import type {
  SideNavEntry,
  SideNavGroup,
  SideNavItem,
  SideNavProps,
  SideNavSeparator,
} from "./side-nav.types";

const isGroup = (entry: SideNavEntry): entry is SideNavGroup =>
  "type" in entry && entry.type === "group";
const isSeparator = (entry: SideNavEntry): entry is SideNavSeparator =>
  "type" in entry && entry.type === "separator";

const NONE: readonly SideNavEntry[] = [];

/** Ids of everything above an item, outermost first, or `null` when it is not in the tree. */
function pathTo(entries: readonly SideNavEntry[], id: string): string[] | null {
  for (const entry of entries) {
    if (isSeparator(entry)) continue;
    if (!isGroup(entry) && entry.id === id) return [];
    const below = pathTo(entry.items ?? [], id);
    if (below !== null) return [entry.id, ...below];
  }
  return null;
}

/** Ids of the entries next to this one, itself included. */
function siblingsOf(entries: readonly SideNavEntry[], id: string): string[] {
  const ids = entries.flatMap((entry) => (isSeparator(entry) ? [] : [entry.id]));
  if (ids.includes(id)) return ids;
  for (const entry of entries) {
    if (isSeparator(entry)) continue;
    const below = siblingsOf(entry.items ?? [], id);
    if (below.length > 0) return below;
  }
  return [];
}

function plainText(node: ReactNode): string {
  return typeof node === "string" || typeof node === "number" ? String(node) : "";
}

interface Tip {
  label: ReactNode;
  top: number;
  side: "left" | "right";
  offset: number;
}

/**
 * The sections of an app in a column at the side, with headings, nested items and an icon-only mode.
 *
 * **Use when** an app has more sections than fit across the top, or sections with pages of their own.
 *
 * **Use instead:** `Navbar` for a few sections across the top, `TabBar` to switch views in one page.
 *
 * **Note:** it fills the height of its container and does not position itself. On a phone, put it in
 * a `Drawer`. Give every top-level item an `icon` if the nav can collapse.
 *
 * @example
 * ```tsx
 * import { SideNav } from "uireload/components/side-nav";
 * import HomeOutlined from "uireload/icons/HomeOutlined";
 * import SettingsOutlined from "uireload/icons/SettingsOutlined";
 *
 * <SideNav
 *   collapsible
 *   current="profile"
 *   items={[
 *     { id: "home", label: "Home", href: "/", icon: <HomeOutlined /> },
 *     {
 *       id: "settings",
 *       label: "Settings",
 *       icon: <SettingsOutlined />,
 *       items: [
 *         { id: "profile", label: "Profile", href: "/settings/profile" },
 *         { id: "billing", label: "Billing", href: "/settings/billing" },
 *       ],
 *     },
 *   ]}
 * />;
 * ```
 */
export const SideNav = forwardRef<HTMLElement, SideNavProps>(function SideNav(inProps, ref) {
  const {
    items,
    footerItems = NONE,
    current,
    onNavigate,
    expanded: expandedProp,
    defaultExpanded,
    onExpandedChange,
    singleExpand = false,
    collapsed: collapsedProp,
    defaultCollapsed = false,
    onCollapsedChange,
    collapsible = false,
    header,
    footer,
    variant = "soft",
    tone = "primary",
    size = "md",
    guides = true,
    label,
    linkComponent: LinkElement = "a",
    messages,
    classNames,
    slotProps,
    className,
    style,
    ...rest
  } = useDefaultProps("SideNav", inProps);
  const t = useTranslator(messages);
  const id = useSafeId("uir-side-nav");

  const [collapsed, setCollapsed] = useControllableState<boolean>({
    value: collapsedProp,
    defaultValue: defaultCollapsed,
    onChange: onCollapsedChange,
  });

  const all = useMemo(() => [...items, ...footerItems], [footerItems, items]);
  const active = useMemo(
    () => new Set(current === undefined ? [] : (pathTo(all, current) ?? [])),
    [all, current]
  );
  const [expanded, setExpanded] = useControllableState<readonly string[]>({
    value: expandedProp,
    defaultValue: [
      ...(defaultExpanded ??
        all.flatMap((entry) => (isGroup(entry) && entry.collapsible === true ? [entry.id] : []))),
      ...active,
    ],
    onChange: (next) => onExpandedChange?.([...next]),
  });

  /* Going to a page inside a closed parent opens the parent, so the current item is never hidden. */
  const navRef = useRef<HTMLElement | null>(null);
  useSlidingMark({
    container: navRef,
    selector: "[data-current]:not([hidden] *)",
    pseudo: "::before",
    current,
  });
  const lastCurrent = useRef(current);
  useEffect(() => {
    if (lastCurrent.current === current) return;
    lastCurrent.current = current;
    setExpanded((open) => {
      const missing = [...active].filter((entry) => !open.includes(entry));
      return missing.length === 0 ? open : [...open, ...missing];
    });
  }, [active, current, setExpanded]);

  const toggle = (entry: string): void => {
    setExpanded((open) => {
      if (open.includes(entry)) return open.filter((other) => other !== entry);
      if (!singleExpand) return [...open, entry];
      const siblings = siblingsOf(all, entry);
      return [...open.filter((other) => !siblings.includes(other)), entry];
    });
  };

  /* Icon-only mode: a nested item opens beside the nav, and a tooltip names each icon. */
  const [flyout, setFlyout] = useState<string | null>(null);
  const flyoutAnchor = useRef<HTMLElement | null>(null);
  const [tip, setTip] = useState<Tip | null>(null);
  useEffect(() => {
    if (!collapsed) {
      setFlyout(null);
      setTip(null);
    }
  }, [collapsed]);
  const showTip = useCallback((element: HTMLElement, text: ReactNode) => {
    const box = element.getBoundingClientRect();
    const rtl = readDirection(element) === "rtl";
    setTip({
      label: text,
      top: box.top + box.height / 2,
      side: rtl ? "right" : "left",
      offset: rtl ? element.ownerDocument.documentElement.clientWidth - box.left : box.right,
    });
  }, []);
  const hideTip = useCallback(() => setTip(null), []);

  /* With icons only, a parent that is also a page is the first link of its own list. */
  const itself = (item: SideNavItem): ReactNode =>
    item.href === undefined
      ? null
      : renderItem({ ...item, items: undefined, badge: undefined }, 1, true);

  const renderItem = (item: SideNavItem, depth: number, inFlyout: boolean): ReactNode => {
    const iconOnly = collapsed && depth === 0 && !inFlyout;
    const children = item.items ?? [];
    const isParent = children.length > 0;
    const isCurrent = item.id === current;
    const isOpen = isParent && !iconOnly && expanded.includes(item.id);
    const disabled = item.disabled === true;
    const listId = `${id}-${idPart(item.id)}`;

    const content = (
      <>
        {isRenderable(item.icon) ? (
          <span
            {...partProps("icon", "uir-side-nav__icon", classNames, slotProps)}
            aria-hidden="true"
          >
            {item.icon}
          </span>
        ) : iconOnly ? (
          /* No icon to show, so the first letter stands in for it. */
          <span
            {...partProps("icon", "uir-side-nav__icon", classNames, slotProps)}
            data-letter=""
            aria-hidden="true"
          >
            {plainText(item.label).slice(0, 1)}
          </span>
        ) : null}
        <span
          {...partProps(
            "label",
            "uir-side-nav__label",
            classNames,
            slotProps,
            iconOnly && "uir-visually-hidden"
          )}
        >
          {item.label}
        </span>
        {isRenderable(item.badge) ? (
          <span {...partProps("badge", "uir-side-nav__badge", classNames, slotProps)}>
            {item.badge}
          </span>
        ) : null}
      </>
    );

    const shared = {
      ...partProps("link", "uir-side-nav__link", classNames, slotProps),
      "aria-current": isCurrent ? ("page" as const) : undefined,
      "aria-disabled": disabled || undefined,
      "data-current": isCurrent ? "" : undefined,
      /* The parent of the current page is marked while its list is closed. */
      "data-within": active.has(item.id) && !isOpen ? "" : undefined,
      "data-disabled": disabled ? "" : undefined,
      ...(iconOnly
        ? {
            onPointerEnter: (event: { currentTarget: HTMLElement; pointerType?: string }) => {
              if (event.pointerType !== "touch") showTip(event.currentTarget, item.label);
            },
            onPointerLeave: hideTip,
            onFocus: (event: { currentTarget: HTMLElement }) => {
              if (event.currentTarget.matches(":focus-visible")) {
                showTip(event.currentTarget, item.label);
              }
            },
            onBlur: hideTip,
          }
        : {}),
    };
    const choose = (): void => {
      hideTip();
      if (inFlyout) setFlyout(null);
      onNavigate?.(item.id);
    };
    const caret = (
      <span className="uir-side-nav__caret" data-open={isOpen ? "" : undefined} aria-hidden="true">
        {glyph("chevron-end")}
      </span>
    );

    let row: ReactNode;
    if (isParent && (iconOnly || item.href === undefined)) {
      row = (
        <button
          {...shared}
          type="button"
          disabled={disabled}
          aria-haspopup={iconOnly ? "dialog" : undefined}
          aria-expanded={iconOnly ? flyout === item.id : isOpen}
          aria-controls={iconOnly ? undefined : listId}
          onClick={(event) => {
            if (!iconOnly) {
              toggle(item.id);
              return;
            }
            hideTip();
            flyoutAnchor.current = event.currentTarget;
            setFlyout(flyout === item.id ? null : item.id);
          }}
        >
          {content}
          {iconOnly ? null : caret}
        </button>
      );
    } else if (item.href !== undefined) {
      row = (
        <LinkElement
          {...shared}
          href={item.href}
          target={item.target}
          rel={item.rel}
          onClick={(event: MouseEvent<HTMLElement>) => {
            if (disabled) event.preventDefault();
            else choose();
          }}
        >
          {content}
        </LinkElement>
      );
    } else {
      row = (
        <button
          {...shared}
          type="button"
          disabled={disabled}
          onClick={() => {
            item.onSelect?.();
            choose();
          }}
        >
          {content}
        </button>
      );
    }

    return (
      <li {...partProps("item", "uir-side-nav__item", classNames, slotProps)} key={item.id}>
        {/* A parent that is also a page needs two controls: one to go there, one to open it. */}
        {isParent && !iconOnly && item.href !== undefined ? (
          <div className="uir-side-nav__row">
            {row}
            <button
              {...partProps("toggle", "uir-side-nav__toggle", classNames, slotProps)}
              type="button"
              disabled={disabled}
              aria-expanded={isOpen}
              aria-controls={listId}
              aria-label={t("sideNav.toggleItem", { item: plainText(item.label) || item.id })}
              onClick={() => toggle(item.id)}
            >
              {caret}
            </button>
          </div>
        ) : (
          row
        )}
        {/*
          Always in the page, hidden while closed, so that every page of the site is linked from the HTML: a
          search engine reads that and never presses a button. With icons only, the flyout takes its place.
        */}
        {isParent && !(iconOnly && flyout === item.id) ? (
          <ul
            {...partProps("sub-list", "uir-side-nav__sub-list", classNames, slotProps)}
            id={listId}
            hidden={!isOpen}
          >
            {iconOnly ? itself(item) : null}
            {children.map((child) => renderItem(child, depth + 1, inFlyout))}
          </ul>
        ) : null}
        {iconOnly && flyout === item.id ? (
          <Popover
            open
            onOpenChange={(open) => {
              if (!open) setFlyout(null);
            }}
            anchor={flyoutAnchor}
            placement="end"
            align="start"
            offset={8}
            label={plainText(item.label) || undefined}
            className={cx("uir-side-nav__flyout", classNames?.flyout, slotProps?.flyout?.className)}
          >
            <div
              className="uir-side-nav__flyout-body"
              data-size={size}
              data-variant={variant}
              data-tone={tone}
            >
              <div className="uir-side-nav__group-label">{item.label}</div>
              <ul className="uir-side-nav__list">
                {itself(item)}
                {children.map((child) => renderItem(child, 1, true))}
              </ul>
            </div>
          </Popover>
        ) : null}
      </li>
    );
  };

  const renderEntry = (entry: SideNavEntry, index: number): ReactNode => {
    if (isSeparator(entry)) {
      return (
        <li
          {...partProps("separator", "uir-side-nav__separator", classNames, slotProps)}
          key={entry.id ?? `separator-${index}`}
          role="presentation"
        />
      );
    }
    if (!isGroup(entry)) return renderItem(entry, 0, false);

    const labelId = `${id}-${idPart(entry.id)}-label`;
    const open = entry.collapsible !== true || collapsed || expanded.includes(entry.id);
    const heading = partProps(
      "group-label",
      "uir-side-nav__group-label",
      classNames,
      slotProps,
      collapsed && "uir-visually-hidden"
    );
    return (
      <li {...partProps("group", "uir-side-nav__group", classNames, slotProps)} key={entry.id}>
        {entry.collapsible === true && !collapsed ? (
          <button
            {...heading}
            id={labelId}
            type="button"
            aria-expanded={open}
            onClick={() => toggle(entry.id)}
          >
            <span>{entry.label}</span>
            <span
              className="uir-side-nav__caret"
              data-open={open ? "" : undefined}
              aria-hidden="true"
            >
              {glyph("chevron-end")}
            </span>
          </button>
        ) : (
          <div {...heading} id={labelId}>
            {entry.label}
          </div>
        )}
        <ul className="uir-side-nav__list" aria-labelledby={labelId} hidden={!open}>
          {entry.items.map((item) => renderItem(item, 0, false))}
        </ul>
      </li>
    );
  };

  const slot = (content: SideNavProps["header"]): ReactNode =>
    typeof content === "function" ? content(collapsed) : content;
  const headerContent = slot(header);
  const footerContent = slot(footer);
  const collapseName = t(collapsed ? "sideNav.expand" : "sideNav.collapse");

  return (
    <nav
      aria-label={label ?? t("common.mainNavigation")}
      {...rest}
      {...partProps("root", "uir-side-nav", classNames, slotProps, className)}
      style={{ ...slotProps?.root?.style, ...style }}
      ref={composeRefs(navRef, ref)}
      data-collapsed={collapsed ? "" : undefined}
      data-variant={variant}
      data-tone={tone}
      data-size={size}
      data-guides={guides ? "" : undefined}
    >
      {isRenderable(headerContent) ? (
        <div {...partProps("header", "uir-side-nav__header", classNames, slotProps)}>
          {headerContent}
        </div>
      ) : null}
      <div
        {...partProps("content", "uir-side-nav__content", classNames, slotProps)}
        onScroll={hideTip}
      >
        <ul {...partProps("list", "uir-side-nav__list", classNames, slotProps)}>
          {items.map(renderEntry)}
        </ul>
      </div>
      {footerItems.length > 0 || isRenderable(footerContent) || collapsible ? (
        <div {...partProps("footer", "uir-side-nav__footer", classNames, slotProps)}>
          {footerItems.length > 0 ? (
            <ul className="uir-side-nav__list">{footerItems.map(renderEntry)}</ul>
          ) : null}
          {footerContent}
          {collapsible ? (
            <button
              {...partProps(
                "collapse-button",
                "uir-side-nav__link uir-side-nav__collapse-button",
                classNames,
                slotProps
              )}
              type="button"
              aria-expanded={!collapsed}
              onClick={() => setCollapsed(!collapsed)}
              onPointerEnter={(event) => {
                if (collapsed && event.pointerType !== "touch") {
                  showTip(event.currentTarget, collapseName);
                }
              }}
              onPointerLeave={hideTip}
              onFocus={(event) => {
                if (collapsed && event.currentTarget.matches(":focus-visible")) {
                  showTip(event.currentTarget, collapseName);
                }
              }}
              onBlur={hideTip}
            >
              <span className="uir-side-nav__icon" aria-hidden="true">
                {glyph("sidebar-toggle")}
              </span>
              <span className={cx("uir-side-nav__label", collapsed && "uir-visually-hidden")}>
                {collapseName}
              </span>
            </button>
          ) : null}
        </div>
      ) : null}
      {tip === null ? null : (
        <Portal>
          <div
            {...partProps("tip", "uir-side-nav__tip", classNames, slotProps)}
            /* The item is named already; this is for the eye. */
            aria-hidden="true"
            style={{ top: tip.top, [tip.side]: tip.offset }}
          >
            {tip.label}
          </div>
        </Portal>
      )}
    </nav>
  );
});
