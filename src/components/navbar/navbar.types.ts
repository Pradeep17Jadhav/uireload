import type { PartClassNames } from "../../types";
/**
 * Prop types for Navbar.
 *
 * Provenance for this component — the counterpart consulted in each reference
 * library and the symbol behind each non-obvious choice — is recorded in
 * `docs/references.md`. It is not repeated here, because these comments ship as
 * the published `.d.ts`.
 */

import type { CSSProperties, ElementType, HTMLAttributes, ReactNode, Ref } from "react";
import type { Breakpoint, Size, Tone } from "../../foundations";
import type { Messages } from "../../i18n";

/** One destination in the bar. */
export interface NavbarItem {
  /** Stable identity, reported by `onNavigate` and matched by `current`. */
  id: string;

  /** The link's text. */
  label: ReactNode;

  /**
   * Where it goes.
   *
   * A destination makes the item a real `<a href>`, so it can be middle-clicked,
   * copied, and crawled. An item with no `href` but an `onSelect` becomes a
   * `<button>` instead, because it performs an action rather than navigating —
   * "Sign out" is not a link, and rendering it as one is a lie the browser will
   * try to follow.
   */
  href?: string | undefined;

  /** Called when an item with no `href` is activated. */
  onSelect?: (() => void) | undefined;

  /**
   * This is the current page.
   *
   * Set on the item, or centrally through the navbar's `current` prop. Rendered
   * as `aria-current="page"`, which is what lets a screen reader user answer
   * "where am I?" without reading every link.
   */
  current?: boolean | undefined;

  /** Not activatable. Rendered with `aria-disabled`; a link stays focusable. */
  disabled?: boolean | undefined;

  /** Leading adornment. Give it an `aria-hidden` icon — `label` is the name. */
  icon?: ReactNode | undefined;

  /** Secondary text, for a vertical bar where there is room for it, and for the items inside another. */
  description?: ReactNode | undefined;

  /**
   * Destinations inside this one, one level deep. The item becomes a button that opens a panel with them. It
   * needs no `href` of its own: put the page it stands for first.
   */
  items?: readonly NavbarItem[] | undefined;

  /** Columns of that panel, where there is room. @default 1 */
  columns?: 1 | 2 | 3 | undefined;
}

/** Inner parts of a navbar, for `classNames`: each takes a class next to the stable `uir-navbar__<part>` one. */
export type NavbarPart =
  | "root"
  | "actions"
  | "brand"
  | "caret"
  | "description"
  | "icon"
  | "item"
  | "label"
  | "link"
  | "list"
  | "panel"
  | "submenu"
  | "toggle";

export interface NavbarOwnProps {
  /** The destinations, in order. */
  items: readonly NavbarItem[];

  /**
   * The navigation landmark's name.
   *
   * Defaults to the catalogue's "Main". A `<nav>` with no name is announced as
   * "navigation" and nothing else, so a page with two of them gives the user no
   * way to tell them apart — pass a distinct name when there is more than one.
   */
  label?: string | undefined;

  /**
   * The current page's id.
   *
   * Overrides `item.current`, so a consumer holding one piece of state does not
   * have to copy it into every item on every render.
   */
  current?: string | undefined;

  /** Called with the activated item's id, whether it navigated or acted. */
  onNavigate?: ((id: string) => void) | undefined;

  /** Along the inline axis, or down the block axis. @default "horizontal" */
  orientation?: "horizontal" | "vertical" | undefined;

  /**
   * How the bar sits in the page.
   *
   * `sticky` and `fixed` both take the bar out of normal flow; `fixed` also
   * removes its space from the document, so a consumer choosing it is
   * responsible for the padding that keeps content clear of the bar.
   *
   * @default "static"
   */
  position?: "static" | "sticky" | "fixed" | undefined;

  /**
   * Collapse a horizontal bar behind a menu button below this breakpoint: `sm` 600px, `md` 900px,
   * `lg` 1200px, `xl` 1536px.
   *
   * The items and `actions` move into a panel under the bar; `brand` and the button stay. The
   * switch is a media query, so the server's markup is right at every width. Ignored by a vertical
   * bar. Without it, a bar too narrow for its content wraps onto more lines.
   */
  collapseBelow?: Exclude<Breakpoint, "xs"> | undefined;

  /**
   * The menu button's accessible name, when `collapseBelow` is set.
   *
   * Defaults to the catalogue's "Navigation menu".
   */
  toggleLabel?: string | undefined;

  /**
   * What renders an item that has an `href`: a router's link component, for client-side navigation.
   *
   * It receives `href`, `className`, `onClick`, the ARIA and `data-*` attributes and the children,
   * and must pass them to an `<a>`.
   *
   * @default "a"
   */
  linkComponent?: ElementType | undefined;

  /** Content before the items — a product name, a logo. */
  brand?: ReactNode | undefined;

  /** Content after the items — a sign-in button, a `Menu`. */
  actions?: ReactNode | undefined;

  /**
   * How the current link is marked: `line` draws a line at the edge of the bar, `soft` a tint behind the link,
   * and `solid` a full colour.
   *
   * @default "line"
   */
  variant?: "line" | "soft" | "solid" | undefined;

  /** Colour of the current link. @default "primary" */
  tone?: Tone | undefined;

  /** Control size, matching the ladder every other control uses. @default "md" */
  size?: Size | undefined;

  /** Disables every item. @default false */
  disabled?: boolean | undefined;

  /** Merged onto the component root, never onto a link. */
  className?: string | undefined;

  /** Replaces the built-in strings, for translation. `UIReloadConfigProvider` sets them for the whole app. */
  messages?: Messages | undefined;

  /** Extra class names per inner part, next to the stable `uir-navbar__<part>` classes. */
  classNames?: PartClassNames<NavbarPart> | undefined;

  /** Inline styles for the component root. Used sparingly. */
  style?: CSSProperties | undefined;

  /** Forwarded to the root. */
  ref?: Ref<HTMLElement | undefined> | undefined;
}

export type NavbarProps = NavbarOwnProps &
  Omit<HTMLAttributes<HTMLElement>, keyof NavbarOwnProps | "children">;
