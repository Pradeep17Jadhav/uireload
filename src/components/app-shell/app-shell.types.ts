import type { ElementType, HTMLAttributes, ReactNode, Ref } from "react";
import type { Breakpoint } from "../../foundations";
import type { Messages } from "../../i18n";
import type { PartClassNames } from "../../types";
import type { SideNavProps } from "../side-nav";

/** Inner parts of an app shell, for `classNames`. */
export type AppShellPart =
  | "root"
  | "skip-link"
  | "header"
  | "nav-toggle"
  | "header-content"
  | "sidebar"
  | "drawer"
  | "main"
  | "aside"
  | "footer";

export interface AppShellOwnProps {
  /** The page. */
  children?: ReactNode | undefined;
  /** The bar at the top: a logo, a search, a `UserMenu`. */
  header?: ReactNode | undefined;
  /** The sidebar, as the props of a `SideNav`. On a small screen it opens as a drawer. */
  nav?: Omit<SideNavProps, "ref"> | undefined;
  /** A sidebar of your own, in place of `nav`. It gets `inDrawer`, and `close` for the drawer. */
  sidebar?:
    ReactNode | ((state: { inDrawer: boolean; close: () => void }) => ReactNode) | undefined;
  /** A second column at the far end, such as details or help. Hidden on a small screen. */
  aside?: ReactNode | undefined;
  /** A bar under the content that stays in view. */
  footer?: ReactNode | undefined;
  /** The screen width under which the sidebar becomes a drawer. @default "md" */
  collapseBelow?: Exclude<Breakpoint, "xs"> | undefined;
  /** Whether the bar at the top spans the sidebar, or the sidebar runs up to the top. @default "header" */
  span?: "header" | "sidebar" | undefined;
  /** Puts space around the page. @default true */
  padded?: boolean | undefined;
  /** Height of the frame. The page scrolls inside it. @default "100dvh" */
  height?: number | string | undefined;
  /** Whether the drawer is open, when you control it. */
  drawerOpen?: boolean | undefined;
  /** Called when the drawer opens or closes. */
  onDrawerOpenChange?: ((open: boolean) => void) | undefined;
  /** Element of the page area. Use `"div"` if the page brings its own `main`. @default "main" */
  mainAs?: ElementType | undefined;
  /** Replaces the built-in strings, for translation. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<AppShellPart> | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLDivElement> | undefined;
}

export type AppShellProps = AppShellOwnProps &
  Omit<HTMLAttributes<HTMLDivElement>, keyof AppShellOwnProps>;
