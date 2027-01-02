import type { CSSProperties, ElementType, HTMLAttributes, ReactNode, Ref } from "react";
import type { Messages } from "../../i18n";
import type { Size, Tone } from "../../foundations";
import type { PartClassNames, PartSlotProps } from "../../types";

/** One destination, or a parent of several. */
export interface SideNavItem {
  /** Stable identity, matched against `current` and reported to `onNavigate`. Also the React key. */
  id: string;
  /** The text of the item. A tooltip shows it when the nav is collapsed. */
  label: ReactNode;
  /** Icon before the label. It is all that is left when the nav is collapsed. */
  icon?: ReactNode | undefined;
  /** Where the item goes. Without it, the item is a button. */
  href?: string | undefined;
  /** Where the link opens. Only with `href`. */
  target?: string | undefined;
  /** The link's `rel`, such as `"nofollow"`. Only with `href`; never defaulted. */
  rel?: string | undefined;
  /** Runs when an item without an `href` is chosen. */
  onSelect?: (() => void) | undefined;
  /** Something small after the label, such as a `Badge` with a count. */
  badge?: ReactNode | undefined;
  /** Shows the item but does not follow it. @default false */
  disabled?: boolean | undefined;
  /** Items under this one. It then opens and closes. Their links stay in the HTML while it is closed. */
  items?: readonly SideNavItem[] | undefined;
}

/** Items under a heading. */
export interface SideNavGroup {
  /** Tells a group from an item. */
  type: "group";
  /** Stable identity. Needed for `collapsible`. */
  id: string;
  /** The heading. */
  label: ReactNode;
  /** The items under it. */
  items: readonly SideNavItem[];
  /** Lets the heading open and close its items. @default false */
  collapsible?: boolean | undefined;
}

/** A line between items. */
export interface SideNavSeparator {
  /** Tells a line from an item. */
  type: "separator";
  /** Stable identity. Its position by default. */
  id?: string | undefined;
}

/** Anything that can go in `items`. */
export type SideNavEntry = SideNavItem | SideNavGroup | SideNavSeparator;

/** Inner parts of a side nav, for `classNames` and `slotProps`. */
export type SideNavPart =
  | "root"
  | "header"
  | "content"
  | "list"
  | "group"
  | "group-label"
  | "item"
  | "link"
  | "icon"
  | "label"
  | "badge"
  | "toggle"
  | "sub-list"
  | "separator"
  | "footer"
  | "collapse-button"
  | "flyout"
  | "tip";

export interface SideNavOwnProps {
  /** The destinations, in order. Nest them with `items`, or put them under a heading with a group. */
  items: readonly SideNavEntry[];
  /** Items pinned to the bottom, such as settings and help. */
  footerItems?: readonly SideNavEntry[] | undefined;
  /** Id of the item for the page being shown. Its parents open by themselves. */
  current?: string | undefined;
  /** Called with the id of the item that was chosen, links included. */
  onNavigate?: ((id: string) => void) | undefined;
  /** Ids of the open parents and groups, when controlled. */
  expanded?: readonly string[] | undefined;
  /** Ids of the parents and groups that start open, when uncontrolled. Collapsible groups all do by default. */
  defaultExpanded?: readonly string[] | undefined;
  /** Called with the ids of the open parents and groups. */
  onExpandedChange?: ((expanded: string[]) => void) | undefined;
  /** Keeps at most one parent open per level. @default false */
  singleExpand?: boolean | undefined;
  /** Shows icons only, when controlled. */
  collapsed?: boolean | undefined;
  /** Whether it starts with icons only, when uncontrolled. @default false */
  defaultCollapsed?: boolean | undefined;
  /** Called with the new state when the collapse button is pressed. */
  onCollapsedChange?: ((collapsed: boolean) => void) | undefined;
  /** Shows the button that collapses it to icons. @default false */
  collapsible?: boolean | undefined;
  /** Content above the items, such as a logo. A function is told whether the nav is collapsed. */
  header?: ReactNode | ((collapsed: boolean) => ReactNode) | undefined;
  /** Content below the items, such as the account. A function is told whether the nav is collapsed. */
  footer?: ReactNode | ((collapsed: boolean) => ReactNode) | undefined;
  /** How the current item is marked. @default "soft" */
  variant?: "soft" | "solid" | "line" | undefined;
  /** Colour of the current item. @default "primary" */
  tone?: Tone | undefined;
  /** Height of the items. @default "md" */
  size?: Size | undefined;
  /** Draws a line down the side of nested items. @default true */
  guides?: boolean | undefined;
  /** Accessible name of the landmark. @default "Main" */
  label?: string | undefined;
  /** Component to render links with, such as a router's `Link`. @default "a" */
  linkComponent?: ElementType | undefined;
  /** Replaces the built-in strings, by key. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<SideNavPart> | undefined;
  /** Extra props per inner part. */
  slotProps?: PartSlotProps<SideNavPart> | undefined;
  /** Extra class name for the root element. */
  className?: string | undefined;
  /** Extra styles for the root element. */
  style?: CSSProperties | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLElement> | undefined;
}

export type SideNavProps = SideNavOwnProps &
  Omit<HTMLAttributes<HTMLElement>, keyof SideNavOwnProps | "children">;
