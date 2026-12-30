import type { ElementType, HTMLAttributes, ReactNode, Ref } from "react";
import type { Tone } from "../../foundations";
import type { Messages } from "../../i18n";
import type { PartClassNames } from "../../types";

/** One destination of a bottom navigation. */
export interface BottomNavItem {
  /** Identifies it, and is reported by `onNavigate`. */
  id: string;
  /** Its name. One word fits best. */
  label: string;
  /** Its icon. */
  icon: ReactNode;
  /** The icon while it is the current one, such as the filled version. */
  currentIcon?: ReactNode | undefined;
  /** Makes it a link. */
  href?: string | undefined;
  /** A `Badge` on the corner of the icon: a number, or `true` for a dot. */
  badge?: ReactNode | true | undefined;
  /** What the badge says, for a screen reader: "3 unread". */
  badgeLabel?: string | undefined;
  /**
   * Makes it an action and not a place: "More" that opens a `Drawer`, or "Add". It is never the current one, and
   * `onNavigate` is not called for it.
   */
  onSelect?: (() => void) | undefined;
  /** Whether what an action opens is open, for a screen reader. */
  expanded?: boolean | undefined;
  /** Greys it out. */
  disabled?: boolean | undefined;
}

/** Inner parts of a bottom navigation, for `classNames`. */
export type BottomNavPart = "root" | "list" | "item" | "link" | "icon" | "badge" | "label";

export interface BottomNavOwnProps {
  /** Three to five destinations. One of them can be an action. */
  items: readonly BottomNavItem[];
  /** `id` of the destination people are on, when you control it. */
  current?: string | undefined;
  /** `id` it starts on. */
  defaultCurrent?: string | undefined;
  /** Called with the `id` of the destination that is pressed. */
  onNavigate?: ((id: string) => void) | undefined;
  /** Name of the navigation. @default "Main" */
  label?: string | undefined;
  /** Which names are shown. The hidden ones are still read out. @default "always" */
  labels?: "always" | "current" | "never" | undefined;
  /**
   * `fixed` holds it at the bottom of the screen, over the page. `sticky` at the bottom of its container,
   * and `static` leaves it where it is.
   *
   * @default "fixed"
   */
  position?: "fixed" | "sticky" | "static" | undefined;
  /**
   * How the current destination is marked: `soft` tints a ground behind its icon, `solid` fills that ground, and
   * `line` draws a line at the top of the bar.
   *
   * @default "soft"
   */
  variant?: "soft" | "solid" | "line" | undefined;
  /** Colour of the current destination. @default "primary" */
  tone?: Tone | undefined;
  /** Puts the icon beside the name when there is room. @default false */
  inline?: boolean | undefined;
  /** Component for the links, such as your router's. @default "a" */
  linkComponent?: ElementType | undefined;
  /** Replaces the built-in strings, for translation. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<BottomNavPart> | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLElement> | undefined;
}

export type BottomNavProps = BottomNavOwnProps &
  Omit<HTMLAttributes<HTMLElement>, keyof BottomNavOwnProps | "children">;
