/**
 * AppShell: the frame of an app. Built on `SideNav`, `Drawer`, `IconButton` and `Link`.
 *
 * The sidebar and the button that opens it are both rendered, and the stylesheet shows one of them. So the
 * first paint is right on every screen, with nothing to measure and nothing that jumps after hydration.
 */

import { forwardRef, useEffect, useRef, type CSSProperties } from "react";
import { up, useMediaQuery } from "../../hooks";
import {
  cssLength,
  cx,
  glyph,
  isRenderable,
  useTranslator,
  useControllableState,
  useDefaultProps,
  useSafeId,
} from "../../internal";
import { Drawer } from "../drawer";
import { IconButton } from "../icon-button";
import { Link } from "../link";
import { SideNav } from "../side-nav";
import type { AppShellProps } from "./app-shell.types";

/**
 * The frame of an app: a top bar, a sidebar and the page.
 *
 * **Use when** every page of an app shares the same navigation.
 *
 * **Use instead:** `Navbar` for a website with a few links, `Container` for the width of a page.
 *
 * **Note:** on a small screen the sidebar moves into a drawer, with a button in the top bar. The page
 * scrolls inside the frame.
 *
 * @example
 * ```tsx
 * import { AppShell } from "uireload/components/app-shell";
 *
 * <AppShell
 *   header={<strong>Acme</strong>}
 *   nav={{
 *     current: "home",
 *     items: [
 *       { id: "home", label: "Home", href: "/" },
 *       { id: "orders", label: "Orders", href: "/orders" },
 *     ],
 *   }}
 * >
 *   The page goes here.
 * </AppShell>;
 * ```
 */
export const AppShell = forwardRef<HTMLDivElement, AppShellProps>(function AppShell(inProps, ref) {
  const {
    children,
    header,
    nav,
    sidebar,
    aside,
    footer,
    collapseBelow = "md",
    span = "header",
    padded = true,
    height = "100dvh",
    drawerOpen,
    onDrawerOpenChange,
    mainAs: Main = "main",
    messages,
    classNames,
    className,
    style,
    ...rest
  } = useDefaultProps("AppShell", inProps);
  const t = useTranslator(messages);
  const mainId = useSafeId("uir-main");
  const mainRef = useRef<HTMLElement>(null);

  const [open, setOpen] = useControllableState<boolean>({
    value: drawerOpen,
    defaultValue: false,
    onChange: onDrawerOpenChange,
  });
  const close = (): void => setOpen(false);

  /* The sidebar is back in its place, so the drawer over it would show it twice. */
  const wide = useMediaQuery(up(collapseBelow));
  useEffect(() => {
    if (wide && open) setOpen(false);
  }, [open, setOpen, wide]);

  const hasSidebar = nav !== undefined || isRenderable(sidebar);
  const renderSidebar = (inDrawer: boolean) => {
    if (typeof sidebar === "function") return sidebar({ inDrawer, close });
    if (nav === undefined) return sidebar;
    if (!inDrawer) return <SideNav messages={messages} {...nav} />;
    return (
      <SideNav
        messages={messages}
        {...nav}
        collapsed={false}
        collapsible={false}
        onNavigate={(id) => {
          nav.onNavigate?.(id);
          close();
        }}
      />
    );
  };

  return (
    <div
      {...rest}
      ref={ref}
      className={cx("uir-app-shell", classNames?.root, className)}
      style={{ "--uir-app-shell-height": cssLength(height), ...style } as CSSProperties}
      data-collapse-below={collapseBelow}
      data-span={span}
      data-padded={padded ? "" : undefined}
      data-sidebar={hasSidebar ? "" : undefined}
      data-aside={isRenderable(aside) ? "" : undefined}
    >
      <Link
        href={`#${mainId}`}
        className={cx(
          "uir-app-shell__skip-link",
          "uir-visually-hidden",
          "uir-visually-hidden-focusable",
          classNames?.["skip-link"]
        )}
        onClick={(event) => {
          /* Moves focus without a new entry in the history, or a hash that a router would read. */
          event.preventDefault();
          mainRef.current?.focus();
        }}
      >
        {t("appShell.skip")}
      </Link>
      {isRenderable(header) || hasSidebar ? (
        <header className={cx("uir-app-shell__header", classNames?.header)}>
          {hasSidebar ? (
            <IconButton
              variant="ghost"
              aria-label={t("appShell.openNav")}
              aria-haspopup="dialog"
              aria-expanded={open}
              onClick={() => setOpen(true)}
              className={cx("uir-app-shell__nav-toggle", classNames?.["nav-toggle"])}
            >
              {glyph("menu")}
            </IconButton>
          ) : null}
          <div className={cx("uir-app-shell__header-content", classNames?.["header-content"])}>
            {header}
          </div>
        </header>
      ) : null}
      {hasSidebar ? (
        <div className={cx("uir-app-shell__sidebar", classNames?.sidebar)}>
          {renderSidebar(false)}
        </div>
      ) : null}
      <Main
        ref={mainRef}
        id={mainId}
        tabIndex={-1}
        className={cx("uir-app-shell__main", classNames?.main)}
      >
        {children}
      </Main>
      {isRenderable(aside) ? (
        <aside className={cx("uir-app-shell__aside", classNames?.aside)}>{aside}</aside>
      ) : null}
      {isRenderable(footer) ? (
        <footer className={cx("uir-app-shell__footer", classNames?.footer)}>{footer}</footer>
      ) : null}
      {hasSidebar ? (
        <Drawer
          messages={messages}
          open={open && !wide}
          modal
          onClose={close}
          title={t("appShell.nav")}
          className={cx("uir-app-shell__drawer", classNames?.drawer)}
        >
          {renderSidebar(true)}
        </Drawer>
      ) : null}
    </div>
  );
});
