/** Breadcrumbs: the path from the top of the site to this page. */

import { Fragment, forwardRef, useEffect, useRef, useState, type ReactNode } from "react";
import {
  composeRefs,
  cx,
  glyph,
  isRenderable,
  partProps,
  useTranslator,
  useDefaultProps,
  useIsomorphicLayoutEffect,
} from "../../internal";
import { Popover } from "../popover";
import { breadcrumbList } from "./structured-data";
import type { BreadcrumbItem, BreadcrumbsProps } from "./breadcrumbs.types";

/**
 * The path from the top of the site to the current page, with a link for each step.
 *
 * **Use when** pages are nested and people arrive in the middle, from a search or a shared link.
 *
 * **Use instead:** `Stepper` for progress through a task, `Navbar` or `SideNav` for the main sections.
 *
 * **Note:** the last item is the current page and is not a link, even when it has an `href`.
 *
 * @example
 * ```tsx
 * import { Breadcrumbs } from "uireload/components/breadcrumbs";
 *
 * <Breadcrumbs
 *   maxItems={4}
 *   items={[
 *     { id: "home", label: "Home", href: "/" },
 *     { id: "reports", label: "Reports", href: "/reports" },
 *     { id: "march", label: "March 2026" },
 *   ]}
 * />;
 * ```
 */
export const Breadcrumbs = forwardRef<HTMLElement, BreadcrumbsProps>(
  function Breadcrumbs(inProps, ref) {
    const {
      items,
      separator,
      maxItems,
      itemsBeforeCollapse = 1,
      itemsAfterCollapse = 1,
      collapseTo = "menu",
      structuredData = false,
      wrap = true,
      underline = "hover",
      size = "md",
      label,
      linkComponent: LinkElement = "a",
      onNavigate,
      messages,
      classNames,
      slotProps,
      className,
      style,
      ...rest
    } = useDefaultProps("Breadcrumbs", inProps);
    const t = useTranslator(messages);

    const rootRef = useRef<HTMLElement | null>(null);
    const listRef = useRef<HTMLOListElement | null>(null);
    const moreRef = useRef<HTMLButtonElement | null>(null);
    const [expanded, setExpanded] = useState(false);
    const [open, setOpen] = useState(false);

    const auto = maxItems === "auto";
    const before = Math.max(0, itemsBeforeCollapse);
    const after = Math.max(1, itemsAfterCollapse);
    const collapsible = Math.max(0, items.length - before - after);

    /*
     * `auto` finds how many steps to hide by trying: every layout pass that still overflows hides
     * one more. A new width or a new path starts again from none.
     */
    const [autoHidden, setAutoHidden] = useState(0);
    const [width, setWidth] = useState(0);
    useEffect(() => {
      const root = rootRef.current;
      if (!auto || root === null || typeof ResizeObserver === "undefined") return;
      const observer = new ResizeObserver(() => setWidth(root.clientWidth));
      observer.observe(root);
      return () => observer.disconnect();
    }, [auto]);
    const measureKey = `${width}|${items.map((item) => item.id).join("|")}`;
    const measured = useRef(measureKey);
    useIsomorphicLayoutEffect(() => {
      const list = listRef.current;
      if (!auto || list === null) return;
      if (measured.current !== measureKey) {
        measured.current = measureKey;
        /* Starts over from the whole path. When it is there already, it is measured right away. */
        if (autoHidden !== 0) {
          setAutoHidden(0);
          return;
        }
      }
      if (list.scrollWidth > list.clientWidth + 1 && autoHidden < collapsible) {
        /* One hidden step saves nothing over the button that replaces it, so start at two. */
        setAutoHidden(autoHidden === 0 ? Math.min(2, collapsible) : autoHidden + 1);
      }
    }, [auto, autoHidden, collapsible, measureKey]);

    let hiddenCount = 0;
    if (!expanded) {
      if (auto) hiddenCount = Math.min(autoHidden, collapsible);
      else if (maxItems !== undefined && items.length > maxItems) hiddenCount = collapsible;
    }
    const hiddenItems = items.slice(before, before + hiddenCount);

    const marked = items.findIndex((item) => item.current === true);
    const currentIndex = marked === -1 ? items.length - 1 : marked;
    const data =
      structuredData === false ? null : breadcrumbList(items, currentIndex, structuredData);

    const content = (item: BreadcrumbItem): ReactNode => (
      <>
        {isRenderable(item.icon) ? (
          <span
            {...partProps("icon", "uir-breadcrumbs__icon", classNames, slotProps)}
            aria-hidden="true"
          >
            {item.icon}
          </span>
        ) : null}
        <span {...partProps("label", "uir-breadcrumbs__label", classNames, slotProps)}>
          {item.label}
        </span>
      </>
    );

    const step = (item: BreadcrumbItem, current: boolean): ReactNode => {
      const shared = partProps("link", "uir-breadcrumbs__link", classNames, slotProps);
      if (current) {
        return (
          <span {...shared} aria-current="page" data-current="">
            {content(item)}
          </span>
        );
      }
      const follow = (): void => {
        setOpen(false);
        onNavigate?.(item.id);
      };
      if (item.href !== undefined) {
        return (
          <LinkElement {...shared} href={item.href} onClick={follow}>
            {content(item)}
          </LinkElement>
        );
      }
      if (item.onSelect !== undefined) {
        return (
          <button
            {...shared}
            type="button"
            onClick={() => {
              item.onSelect?.();
              follow();
            }}
          >
            {content(item)}
          </button>
        );
      }
      return (
        <span {...shared} data-static="">
          {content(item)}
        </span>
      );
    };

    const divider = (
      <span
        {...partProps("separator", "uir-breadcrumbs__separator", classNames, slotProps)}
        data-custom={isRenderable(separator) ? "" : undefined}
        aria-hidden="true"
      >
        {isRenderable(separator) ? separator : glyph("chevron-end")}
      </span>
    );

    return (
      <nav
        aria-label={label ?? t("breadcrumbs.label")}
        {...rest}
        {...partProps("root", "uir-breadcrumbs", classNames, slotProps, className)}
        style={{ ...slotProps?.root?.style, ...style }}
        ref={composeRefs(rootRef, ref)}
        data-size={size}
        data-underline={underline}
        data-nowrap={auto || !wrap ? "" : undefined}
      >
        <ol {...partProps("list", "uir-breadcrumbs__list", classNames, slotProps)} ref={listRef}>
          {items.map((item, index) => {
            const collapsed = index >= before && index < before + hiddenCount;
            return (
              <Fragment key={item.id}>
                {collapsed && index === before ? (
                  <li {...partProps("item", "uir-breadcrumbs__item", classNames, slotProps)}>
                    <button
                      {...partProps("more", "uir-breadcrumbs__more", classNames, slotProps)}
                      ref={moreRef}
                      type="button"
                      aria-label={t("breadcrumbs.more", { count: hiddenCount })}
                      aria-haspopup={collapseTo === "menu" ? "dialog" : undefined}
                      aria-expanded={collapseTo === "menu" ? open : undefined}
                      onClick={() => {
                        if (collapseTo === "menu") setOpen(!open);
                        else {
                          setExpanded(true);
                          /* The button is about to go, so the focus moves to the path itself. */
                          listRef.current
                            ?.querySelector<HTMLElement>(
                              "li:not([hidden]) > :is(a, button:not(.uir-breadcrumbs__more))"
                            )
                            ?.focus();
                        }
                      }}
                    >
                      {glyph("more")}
                    </button>
                    {divider}
                  </li>
                ) : null}
                {/* A collapsed step stays in the page: a search engine follows links, and presses no button. */}
                <li
                  {...partProps("item", "uir-breadcrumbs__item", classNames, slotProps)}
                  hidden={collapsed}
                >
                  {step(item, index === currentIndex)}
                  {index < items.length - 1 ? divider : null}
                </li>
              </Fragment>
            );
          })}
        </ol>
        {collapseTo === "menu" && hiddenCount > 0 ? (
          <Popover
            open={open}
            onOpenChange={setOpen}
            anchor={moreRef}
            placement="bottom"
            align="start"
            offset={4}
            label={t("breadcrumbs.more", { count: hiddenCount })}
            className={cx("uir-breadcrumbs__popup", classNames?.popup, slotProps?.popup?.className)}
          >
            <ul {...partProps("menu", "uir-breadcrumbs__menu", classNames, slotProps)}>
              {hiddenItems.map((item, index) => (
                <li key={item.id}>{step(item, before + index === currentIndex)}</li>
              ))}
            </ul>
          </Popover>
        ) : null}
        {data === null ? null : (
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: data }} />
        )}
      </nav>
    );
  }
);
