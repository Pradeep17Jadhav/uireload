/**
 * Navbar.
 *
 * A `navigation` landmark holding the primary destinations of a page or application.
 *
 * This is deliberately the least clever component in the library. It has no widget
 * pattern, because none exists: the WAI-ARIA authoring practices define no keyboard
 * contract for navigation, and inventing one — arrow keys between links, say — would
 * turn a list of links into a toolbar and make `Tab` mean something different here
 * than everywhere else on the page.
 *
 * The whole accessibility contract is three things, and they are what this component
 * exists to get right:
 *
 *  1. **A named landmark.** A `<nav>` with no accessible name is announced as
 *     "navigation" and nothing else, so a page with a primary and a secondary bar
 *     gives the user no way to tell them apart.
 *  2. **`aria-current="page"`** on exactly one item, so "where am I?" is answerable
 *     without reading every link.
 *  3. **An honest element per item.** A destination is an `<a href>`; an action is a
 *     `<button>`. Rendering "Sign out" as a link is a claim the browser will try to
 *     follow, and it cannot be middle-clicked or copied.
 *
 * The item list is a `<ul>`, because a navigation bar is a list of places and a screen
 * reader user navigating by list is the fastest route through it.
 */

import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  useState,
  type ElementType,
  type KeyboardEvent,
  type MouseEvent,
  type MouseEventHandler,
} from "react";
import { documentOf, isElement, windowOf } from "../../internal/dom";
import {
  composeHandlers,
  composeRefs,
  cx,
  glyph,
  useDefaultProps,
  useDismiss,
  useIsomorphicLayoutEffect,
  useSlidingMark,
  useTranslator,
} from "../../internal";

import type { PartClassNames } from "../../types";
import type { NavbarItem, NavbarPart, NavbarProps } from "./navbar.types";

/**
 * The main navigation of a site or app: brand, links and actions.
 *
 * **Use when** a site or app needs its main links at the top, or at the side with
 * `orientation="vertical"`.
 *
 * **Use instead:** `TabBar` to switch panels on one page, `Menu` for a dropdown of actions.
 *
 * **Note:** Items are data in `items`. Set `current` to the active item's `id`, and
 * `collapseBelow` for a menu button on small screens. Pass a router's link to `linkComponent`.
 *
 * @example
 * ```tsx
 * import { Navbar } from "uireload/components/navbar";
 *
 * <Navbar
 *   brand="Acme"
 *   current="home"
 *   collapseBelow="md"
 *   items={[
 *     { id: "home", label: "Home", href: "/" },
 *     { id: "pricing", label: "Pricing", href: "/pricing" },
 *   ]}
 * />;
 * ```
 */
export const Navbar = forwardRef<HTMLElement, NavbarProps>(function Navbar(inProps, ref) {
  const {
    items,
    label,
    current,
    onNavigate,
    orientation = "horizontal",
    position = "static",
    brand,
    actions,
    variant = "line",
    tone = "primary",
    size = "md",
    disabled = false,
    collapseBelow,
    toggleLabel,
    linkComponent = "a",
    classNames,
    messages,
    className,
    style,
    onClick,
    onKeyDown,
    onFocusCapture,
    onPointerDownCapture,
    ...rest
  } = useDefaultProps("Navbar", inProps);
  const t = useTranslator(messages);
  const accessibleName =
    label ??
    rest["aria-label"] ??
    (rest["aria-labelledby"] === undefined ? t("common.mainNavigation") : undefined);

  const collapsible = collapseBelow !== undefined && orientation === "horizontal";
  const [open, setOpen] = useState(false);
  const expanded = collapsible && open;
  const panelId = useId();
  const insideEvent = useRef<Event | null>(null);
  const toggleRef = useRef<HTMLButtonElement | null>(null);

  /*
   * The open panel covers the page, so leaving it closes it: a press outside, or focus moving on.
   * Otherwise a keyboard user tabs past the last item into content the panel is hiding.
   *
   * "Outside" is decided by React's tree, not the DOM's. A `Menu` in `actions` renders in a portal, and
   * its events still pass through the bar's capture handlers below, which note them as inside.
   */
  useEffect(() => {
    if (!expanded) return;
    const leave = (event: Event): void => {
      if (event !== insideEvent.current) setOpen(false);
    };
    const doc = documentOf(toggleRef.current);
    doc.addEventListener("pointerdown", leave);
    doc.addEventListener("focusin", leave);
    return () => {
      doc.removeEventListener("pointerdown", leave);
      doc.removeEventListener("focusin", leave);
    };
  }, [expanded]);

  /* Closing hides whatever had focus, so focus returns to the button rather than to the body. */
  const close = (): void => {
    setOpen(false);
    toggleRef.current?.focus({ preventScroll: true });
  };

  const navRef = useRef<HTMLElement | null>(null);
  useSlidingMark({
    container: navRef,
    selector: ".uir-navbar__item:has(> [data-current])",
    pseudo: "::after",
    current: items.find((item) => holdsCurrent(item, current))?.id,
  });

  const list = (
    <ul className={cx("uir-navbar__list", classNames?.["list"])}>
      {items.map((item) => (
        <NavbarEntry
          key={item.id}
          classNames={classNames}
          item={item}
          current={current}
          inPlace={orientation === "vertical"}
          disabled={disabled}
          linkComponent={linkComponent}
          onNavigate={onNavigate}
          onClick={onClick}
        />
      ))}
    </ul>
  );

  const actionsSlot =
    actions !== undefined ? (
      <div className={cx("uir-navbar__actions", classNames?.["actions"])}>{actions}</div>
    ) : null;

  return (
    <nav
      {...rest}
      ref={composeRefs(navRef, ref)}
      className={cx("uir-navbar", classNames?.root, className)}
      style={style}
      /*
       * `aria-label` rather than `aria-labelledby`: a navigation bar has no visible heading of its own, and
       * the product name beside it names the *site*, not this list of destinations.
       */
      aria-label={accessibleName}
      data-orientation={orientation}
      data-position={position}
      data-variant={variant}
      data-tone={tone}
      data-size={size}
      data-collapse-below={collapsible ? collapseBelow : undefined}
      data-expanded={expanded ? "" : undefined}
      onFocusCapture={(event) => {
        insideEvent.current = event.nativeEvent;
        onFocusCapture?.(event);
      }}
      onPointerDownCapture={(event) => {
        insideEvent.current = event.nativeEvent;
        onPointerDownCapture?.(event);
      }}
      onKeyDown={composeHandlers((event: KeyboardEvent<HTMLElement>) => {
        if (!expanded || event.key !== "Escape") return;
        event.preventDefault();
        close();
      }, onKeyDown)}
    >
      {brand !== undefined ? (
        <div className={cx("uir-navbar__brand", classNames?.["brand"])}>{brand}</div>
      ) : null}

      {collapsible ? (
        <>
          {/*
            A disclosure button, not a menu button: what it reveals is still a list of links reached
            with `Tab`. The name stays the same in both states because `aria-expanded` says which.
          */}
          <button
            ref={toggleRef}
            type="button"
            className={cx("uir-navbar__toggle", classNames?.["toggle"])}
            aria-label={toggleLabel ?? t("navbar.toggle")}
            aria-expanded={expanded}
            aria-controls={panelId}
            onClick={() => setOpen(!open)}
          />
          {/*
            Above the breakpoint this wrapper is `display: contents`, so the bar lays out as if it were
            not there. The click handler only closes the panel after a link or item inside it is used.
          */}
          <div
            id={panelId}
            role="presentation"
            className={cx("uir-navbar__panel", classNames?.["panel"])}
            onClick={(event: MouseEvent<HTMLElement>) => {
              if (!expanded || !isElement(event.target)) return;
              const used = event.target.closest("a, button.uir-navbar__link:not([aria-expanded])");
              if (used !== null && used.getAttribute("aria-disabled") !== "true") close();
            }}
          >
            {list}
            {actionsSlot}
          </div>
        </>
      ) : (
        <>
          {list}
          {actionsSlot}
        </>
      )}
    </nav>
  );
});

const isCurrent = (item: NavbarItem, current: string | undefined): boolean =>
  current === undefined ? item.current === true : current === item.id;

/** Whether the current page is this item or one inside it. */
const holdsCurrent = (item: NavbarItem, current: string | undefined): boolean =>
  isCurrent(item, current) || (item.items?.some((inner) => isCurrent(inner, current)) ?? false);

interface EntryProps {
  classNames: PartClassNames<NavbarPart> | undefined;
  item: NavbarItem;
  /** The id of the current page, when the bar was given one. */
  current: string | undefined;
  disabled: boolean;
  /** Lists open in the flow of a vertical bar, instead of over the page. */
  inPlace: boolean;
  linkComponent: ElementType;
  onNavigate: ((id: string) => void) | undefined;
  onClick: MouseEventHandler<HTMLElement> | undefined;
}

/*
 * A button and the destinations it opens. A disclosure and not a menu: they are links, reached with `Tab`
 * like every other link here, and a screen reader hears a list of them.
 */
function NavbarGroup({ item, inner, ...shared }: EntryProps & { inner: readonly NavbarItem[] }) {
  const { classNames, current, disabled, inPlace, onClick } = shared;
  const holds = holdsCurrent(item, current);
  /* Beside a page the list stays as the user left it, and shows where they are. */
  const [open, setOpen] = useState(inPlace && holds);
  const id = useId();
  const root = useRef<HTMLLIElement | null>(null);
  const button = useRef<HTMLButtonElement | null>(null);
  const panel = useRef<HTMLUListElement | null>(null);

  useDismiss({
    active: open && !inPlace,
    onDismiss: () => setOpen(false),
    containerRef: root,
    escape: false,
  });

  /* Under its button, unless it would go past the edge of the screen there. */
  useIsomorphicLayoutEffect(() => {
    const node = panel.current;
    if (!open || node === null) return;
    delete node.dataset["align"];
    const { left, right } = node.getBoundingClientRect();
    if (left < 0 || right > windowOf(node).innerWidth) node.dataset["align"] = "end";
  }, [open]);

  return (
    <li
      ref={root}
      className={cx("uir-navbar__item", classNames?.["item"])}
      data-group=""
      onKeyDown={(event) => {
        if (!open || inPlace || event.key !== "Escape") return;
        /* The menu around it on a phone stays open. */
        event.preventDefault();
        event.stopPropagation();
        setOpen(false);
        button.current?.focus();
      }}
    >
      <button
        ref={button}
        type="button"
        className={cx("uir-navbar__link", classNames?.["link"])}
        aria-expanded={open}
        aria-controls={id}
        disabled={disabled || item.disabled === true}
        data-current={holds ? "" : undefined}
        data-disabled={disabled || item.disabled === true ? "" : undefined}
        onClick={composeHandlers(() => setOpen(!open), onClick)}
      >
        <NavbarLabel item={item} classNames={classNames} />
        {glyph("chevron-down", cx("uir-navbar__caret", classNames?.["caret"]))}
      </button>
      {/*
        Always in the page, hidden while closed. A search engine reads the HTML and never presses a button,
        so links that only exist once the list is open are links to pages it does not find from here.
      */}
      <ul
        ref={panel}
        id={id}
        hidden={!open}
        className={cx("uir-navbar__submenu", classNames?.["submenu"])}
        data-columns={item.columns ?? 1}
        onBlur={(event) => {
          const next = event.relatedTarget;
          if (!inPlace && next !== null && root.current?.contains(next) !== true) setOpen(false);
        }}
        onClick={(event: MouseEvent<HTMLElement>) => {
          if (inPlace) return;
          const used = isElement(event.target) ? event.target.closest("a, button") : null;
          if (used !== null && used.getAttribute("aria-disabled") !== "true") setOpen(false);
        }}
      >
        {inner.map((entry) => (
          <NavbarEntry key={entry.id} {...shared} item={{ ...entry, items: undefined }} />
        ))}
      </ul>
    </li>
  );
}

function NavbarLabel({
  item,
  classNames,
}: {
  item: NavbarItem;
  classNames: PartClassNames<NavbarPart> | undefined;
}) {
  return (
    <>
      {item.icon !== undefined ? (
        <span className={cx("uir-navbar__icon", classNames?.["icon"])} aria-hidden="true">
          {item.icon}
        </span>
      ) : null}
      <span className={cx("uir-navbar__label", classNames?.["label"])}>{item.label}</span>
      {item.description !== undefined ? (
        <span className={cx("uir-navbar__description", classNames?.["description"])}>
          {item.description}
        </span>
      ) : null}
    </>
  );
}

/*
 * One destination.
 *
 * Split out so the element choice and the ARIA decision sit in one readable place rather than being spread
 * through the parent's map callback — an `<a>` and a `<button>` differ in more than their tag name, and the
 * differences are the interesting part.
 */
function NavbarEntry(props: EntryProps) {
  const { item, linkComponent: LinkElement, onNavigate, onClick, classNames } = props;
  if (item.items !== undefined && item.items.length > 0) {
    return <NavbarGroup {...props} inner={item.items} />;
  }
  const isDisabled = props.disabled || item.disabled === true;
  const current = isCurrent(item, props.current);
  const label = <NavbarLabel item={item} classNames={classNames} />;

  /*
   * Quoted keys, and that is not optional.
   *
   * JSX lets an attribute name contain a hyphen — `data-current={...}` in markup is fine — but a key in a
   * plain object literal does not. `{ data-current: x }` is a syntax error in every JavaScript engine: the
   * parser reads `data`, then finds a `-` where it expected `,`. So the two spellings have to differ here,
   * and this is the one place in the component where they do.
   */
  const shared = {
    className: cx("uir-navbar__link", classNames?.["link"]),
    "aria-current": current ? ("page" as const) : undefined,
    "aria-disabled": isDisabled || undefined,
    "data-current": current ? "" : undefined,
    "data-disabled": isDisabled ? "" : undefined,
  };

  /*
   * A destination is a link, an action is a button, and a label with neither is a `<span>`.
   *
   * The third case exists because a navbar sometimes carries a section name that is not yet a page. Rendering
   * it as a link with no `href` would put a focusable, activatable element on the page that does nothing, and
   * rendering it as a button would announce a control that performs no action.
   */
  if (item.href !== undefined) {
    return (
      <li className={cx("uir-navbar__item", classNames?.["item"])}>
        <LinkElement
          {...shared}
          /*
           * The `href` stays, even when the item is disabled.
           *
           * An `<a>` with no `href` has no implicit link role, so dropping it would take the item out of the
           * accessibility tree altogether rather than marking it unavailable — a screen reader user would not
           * hear that the entry exists at all. `aria-disabled` is what says "present but not now", and it
           * keeps the item focusable, which matters because the tab sequence is how this bar is walked.
           *
           * Navigation is stopped by calling `preventDefault()` below rather than by removing the
           * destination, which to assistive technology is indistinguishable from "there is nowhere to go".
           */
          href={item.href}
          target={item.target}
          rel={item.rel}
          onClick={composeHandlers((event: MouseEvent<HTMLElement>) => {
            if (!isDisabled) {
              onNavigate?.(item.id);
              return;
            }
            event.preventDefault();
          }, onClick)}
        >
          {label}
        </LinkElement>
      </li>
    );
  }

  if (item.onSelect !== undefined || onNavigate !== undefined) {
    return (
      <li className={cx("uir-navbar__item", classNames?.["item"])}>
        <button
          {...shared}
          type="button"
          /*
           * Native `disabled`, not `aria-disabled`: a button has the attribute, and using it removes the
           * control from the tab sequence — which is right for a control that cannot be used, unlike the link
           * case above where the alternative was a silently missing entry.
           */
          disabled={isDisabled}
          onClick={composeHandlers(() => {
            if (isDisabled) return;
            item.onSelect?.();
            onNavigate?.(item.id);
          }, onClick)}
        >
          {label}
        </button>
      </li>
    );
  }

  return (
    <li className={cx("uir-navbar__item", classNames?.["item"])}>
      <span {...shared} className={cx(shared.className, "uir-navbar__link--static")}>
        {label}
      </span>
    </li>
  );
}
