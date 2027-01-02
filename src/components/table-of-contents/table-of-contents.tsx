/** TableOfContents: links to the headings of a page, with a mark at the current one. */

import { forwardRef, useEffect, useRef, useState } from "react";
import { documentOf, isElement, rootOf, windowOf } from "../../internal/dom";
import {
  cx,
  composeRefs,
  useSlidingMark,
  useTranslator,
  useControllableState,
  useDefaultProps,
  useSafeId,
} from "../../internal";
import { Link } from "../link";
import { List, ListItem } from "../list";
import { Text } from "../text";
import type { TableOfContentsItem, TableOfContentsProps } from "./table-of-contents.types";

/** How long after the last scroll event a jump to a heading is over, in milliseconds. */
const SETTLED = 150;

/** A heading, next to the list in a shadow root or anywhere in the page. */
const headingOf = (id: string, nav: Element | null): HTMLElement | null =>
  rootOf(nav).getElementById(id) ?? documentOf(nav).getElementById(id);

/** The headings in an element that can be linked to. The rank that comes first is level 1. */
function readHeadings(root: HTMLElement, selector: string): TableOfContentsItem[] {
  const headings = [...root.querySelectorAll<HTMLElement>(selector)].filter(
    (heading) => heading.id !== "" && heading.textContent?.trim() !== ""
  );
  const rank = (heading: HTMLElement): number =>
    Number(/^h([1-6])$/i.exec(heading.tagName)?.[1] ?? 1);
  const top = Math.min(...headings.map(rank));
  return headings.map((heading) => ({
    id: heading.id,
    label: heading.textContent?.trim(),
    level: rank(heading) - top + 1,
  }));
}

/**
 * Links to the headings of a long page, with the one in view marked.
 *
 * **Use when** an article or a page of documentation has more than three headings.
 *
 * **Use instead:** `SideNav` for the pages of a site, `TabBar` to switch between parts.
 *
 * **Note:** each heading needs an `id`. With a fixed top bar, set `scroll-margin-top` on the headings.
 *
 * @example
 * ```tsx
 * import { TableOfContents } from "uireload/components/table-of-contents";
 *
 * <TableOfContents
 *   items={[
 *     { id: "install", label: "Install" },
 *     { id: "usage", label: "Usage" },
 *     { id: "options", label: "Options", level: 2 },
 *   ]}
 * />;
 * ```
 */
export const TableOfContents = forwardRef<HTMLElement, TableOfContentsProps>(
  function TableOfContents(inProps, ref) {
    const {
      items: itemsProp,
      content,
      selector = "h2, h3",
      title,
      hideTitle = false,
      active: activeProp,
      onActiveChange,
      offset = 96,
      line = true,
      size = "sm",
      sticky = false,
      titleAs = "div",
      messages,
      className,
      classNames,
      ...rest
    } = useDefaultProps("TableOfContents", inProps);
    const t = useTranslator(messages);
    const titleId = useSafeId("uir-toc");

    const [found, setFound] = useState<readonly TableOfContentsItem[]>([]);
    const reads = itemsProp === undefined;
    useEffect(() => {
      const root = content?.current;
      if (!reads || root === null || root === undefined) return;
      const read = (): void => {
        const next = readHeadings(root, selector);
        /* Most changes in a page are not to its headings. */
        setFound((now) => (JSON.stringify(now) === JSON.stringify(next) ? now : next));
      };
      read();
      const observer = new MutationObserver(read);
      observer.observe(root, { childList: true, subtree: true, characterData: true });
      return () => observer.disconnect();
    }, [content, reads, selector]);
    const items = itemsProp ?? found;

    const [active, setActive] = useControllableState<string | undefined>({
      value: activeProp,
      defaultValue: undefined,
      onChange: (id) => {
        if (id !== undefined) onActiveChange?.(id);
      },
    });

    const navRef = useRef<HTMLElement | null>(null);
    useSlidingMark({
      container: navRef,
      selector: "[aria-current]",
      pseudo: "::before",
      current: active,
      enabled: line,
    });

    /* Read by the listener, so that a new array or callback does not start it over. */
    const latest = useRef({ items, active, setActive, offset });
    useEffect(() => {
      latest.current = { items, active, setActive, offset };
    });
    /** True while the page is on its way to a heading that was pressed. */
    const jumping = useRef(false);
    const settle = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const ids = items.map((item) => item.id).join(" ");

    useEffect(() => {
      if (ids === "") return;
      let frame = 0;
      const root = rootOf(navRef.current);
      const update = (scroller?: EventTarget | null): void => {
        const { items: now, offset: line, active: current, setActive: set } = latest.current;
        const headings = now.flatMap((item) => headingOf(item.id, navRef.current) ?? []);
        let reached = headings[0];
        for (const heading of headings)
          if (heading.getBoundingClientRect().top <= line) reached = heading;
        /* The last headings may never get to the top, so the end of the page is the last one. */
        const box = isElement(scroller) ? scroller : documentOf(navRef.current).scrollingElement;
        const last = headings[headings.length - 1];
        if (
          box?.contains(last ?? null) &&
          box.scrollTop > 0 &&
          box.scrollTop + box.clientHeight >= box.scrollHeight - 2
        )
          reached = last;
        if (reached !== undefined && reached.id !== current) set(reached.id);
      };
      const handleScroll = (event: Event): void => {
        if (jumping.current) {
          clearTimeout(settle.current);
          settle.current = setTimeout(() => {
            jumping.current = false;
          }, SETTLED);
          return;
        }
        cancelAnimationFrame(frame);
        const { target } = event;
        frame = requestAnimationFrame(() => update(target));
      };
      update();
      /*
       * Captured, because a page that scrolls inside a frame does not tell the window. Neither does what
       * scrolls in a shadow root, and there the root hears it.
       */
      const scrollers = [windowOf(navRef.current), ...(root.nodeType === 11 ? [root] : [])];
      for (const scroller of scrollers)
        scroller.addEventListener("scroll", handleScroll, { capture: true, passive: true });
      return () => {
        for (const scroller of scrollers)
          scroller.removeEventListener("scroll", handleScroll, { capture: true });
        cancelAnimationFrame(frame);
        clearTimeout(settle.current);
      };
    }, [ids]);

    if (items.length === 0) return null;
    return (
      <nav
        aria-labelledby={rest["aria-label"] === undefined ? titleId : undefined}
        {...rest}
        ref={composeRefs(navRef, ref)}
        className={cx("uir-table-of-contents", classNames?.root, className)}
        data-size={size}
        data-line={line ? "" : undefined}
        data-sticky={sticky ? "" : undefined}
      >
        <Text
          as={titleAs}
          variant="h6"
          id={titleId}
          className={cx(
            "uir-table-of-contents__title",
            hideTitle && "uir-visually-hidden",
            classNames?.title
          )}
        >
          {title ?? t("tableOfContents.title")}
        </Text>
        <List
          role="list"
          disablePadding
          className={cx("uir-table-of-contents__list", classNames?.list)}
        >
          {items.map((item) => (
            <ListItem
              key={item.id}
              disablePadding
              className={cx("uir-table-of-contents__item", classNames?.item)}
              data-level={Math.min(4, Math.max(1, item.level ?? 1))}
            >
              <Link
                href={`#${item.id}`}
                underline="none"
                aria-current={item.id === active ? "location" : undefined}
                className={cx("uir-table-of-contents__link", classNames?.link)}
                onClick={(event) => {
                  /* A new tab is no jump in this one. */
                  if (event.metaKey || event.ctrlKey || event.shiftKey) return;
                  jumping.current = true;
                  clearTimeout(settle.current);
                  settle.current = setTimeout(() => {
                    jumping.current = false;
                  }, SETTLED);
                  if (item.id !== active) setActive(item.id);
                  /* The browser does not look for an id in a shadow root. */
                  const heading = headingOf(item.id, navRef.current);
                  if (heading?.getRootNode().nodeType === 11) heading.scrollIntoView?.();
                }}
              >
                {item.label}
              </Link>
            </ListItem>
          ))}
        </List>
      </nav>
    );
  }
);
