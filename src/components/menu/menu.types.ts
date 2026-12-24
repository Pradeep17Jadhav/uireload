import type { PartClassNames } from "../../types";
/**
 * Prop types for Menu.
 *
 * Provenance for this component — the counterpart consulted in each reference
 * library and the symbol behind each non-obvious choice — is recorded in
 * `docs/references.md`. It is not repeated here, because these comments ship as
 * the published `.d.ts`.
 */

import type { CSSProperties, HTMLAttributes, ReactNode, Ref, RefObject } from "react";
import type { OverlayPlacement } from "../../internal";
import type { Messages } from "../../i18n";
import type { Tone } from "../../foundations";

/**
 * Item semantics.
 *
 * `menuitem` is a plain action. `menuitemcheckbox` and `menuitemradio` carry
 * `aria-checked` and are the reason this is a menu rather than a list of buttons.
 */
export type MenuItemRole = "menuitem" | "menuitemcheckbox" | "menuitemradio";

/** One row. */
export interface MenuItem {
  /** Stable identity, reported by `onAction`. */
  id: string;

  /** The item's text. Also the text typeahead matches against. */
  label: ReactNode;

  /**
   * Item semantics.
   *
   * A plain `menuitem` closes the menu when activated. The two checkable roles
   * do not, because toggling one setting and being thrown out of the menu is not
   * what someone adjusting several switches meant.
   *
   * @default "menuitem"
   */
  role?: MenuItemRole | undefined;

  /**
   * The checked state, for the two checkable roles.
   *
   * Controlled by the caller: the menu reports the activation and never changes
   * this itself, so a checkbox item in a menu behaves exactly like a checkbox
   * outside one.
   */
  checked?: boolean | undefined;

  /**
   * Not activatable, but still reachable with the arrow keys.
   *
   * The pattern requires a disabled item to remain focusable, so it is announced
   * as unavailable rather than skipped — a gap in the list the user cannot
   * account for is worse than a row they can see and cannot use.
   */
  disabled?: boolean | undefined;

  /** Leading adornment. Decorative by default; give it an `aria-hidden` icon. */
  icon?: ReactNode | undefined;
  /** The keys that do the same, such as `"Ctrl+C"`. Only shown: listen for them where you need them. */
  shortcut?: string | undefined;
  /** Color of the text. `danger` for what removes something. */
  tone?: Tone | undefined;
  /** Makes the item a link. */
  href?: string | undefined;

  /** Secondary text under or beside the label. */
  description?: ReactNode | undefined;

  /**
   * Whether activating closes the menu.
   *
   * Defaults to `true` for `menuitem` and `false` for the checkable roles. Set
   * it to override the default in either direction.
   */
  closeOnSelect?: boolean | undefined;

  /**
   * Opens a menu of its own beside this row, instead of running an action.
   *
   * It opens on hover, click, Enter or the arrow key that points at it. `role`, `checked` and
   * `closeOnSelect` do nothing on a row like this.
   */
  items?: readonly MenuEntry[] | undefined;

  /** Called when this item is activated, before `onAction`. Not called for a row that opens a menu. */
  onSelect?: (() => void) | undefined;

  /** Its name, when the label is not a text that says it. */
  "aria-label"?: string | undefined;
  /** Any `data-` attribute, for a test or for analytics. */
  [data: `data-${string}`]: string | number | boolean | undefined;
}

/** A divider between groups of items. */
export interface MenuSeparator {
  /** Draws a line between items. */
  type: "separator";

  /** Optional id, for keying. */
  id?: string | undefined;
}

/** A small title over the items that follow it, up to the next title or line. */
export interface MenuHeading {
  /** Writes a title over the items that follow. */
  type: "heading";
  /** The title. */
  label: string;
}

/** Anything that can appear in `Menu`'s `items`. */
export type MenuEntry = MenuItem | MenuSeparator | MenuHeading;

/** Where the surface sits relative to its anchor, in logical terms. */
export type MenuPlacement = OverlayPlacement;

/** Which item receives focus when the menu opens. */
export type MenuInitialFocus = "first" | "last";

/** Inner parts of a menu, for `classNames`: each takes a class next to the stable `uir-menu__<part>` one. */
export type MenuPart =
  | "root"
  | "backdrop"
  | "check"
  | "chevron"
  | "description"
  | "icon"
  | "item"
  | "label"
  | "separator"
  | "shortcut"
  | "heading"
  | "group";

export interface MenuOwnProps {
  /** The rows to render, in order. Interleave {@link MenuSeparator}s freely. */
  items: readonly MenuEntry[];

  /**
   * The element the menu is positioned against, and the node focus returns to
   * on Escape.
   *
   * Also where the trigger's `aria-haspopup` and `aria-expanded` belong.
   */
  anchor: Element | RefObject<Element | null> | null;

  /**
   * Open at a point instead of beside the anchor: viewport coordinates, as a pointer event's
   * `clientX` / `clientY`. For context menus and "right-click here" actions. The menu's
   * inline-start top corner goes at the point, flipping and clamping to stay on screen.
   * The anchor may be `null` then; focus returns to it on close only if it is given.
   *
   * @default null
   */
  anchorPosition?:
    | {
        /** Distance from the left of the viewport, in pixels. */
        x: number; /** Distance from the top of the viewport, in pixels. */
        y: number;
      }
    | null
    | undefined;

  /** Controlled open state. `undefined` means uncontrolled. */
  open?: boolean | undefined;

  /** Initial open state when uncontrolled. @default false */
  defaultOpen?: boolean | undefined;

  /** Called with the new open state, controlled or not. */
  onOpenChange?: ((open: boolean) => void) | undefined;

  /**
   * The menu's accessible name.
   *
   * Defaults to the catalogue's "Menu". A `role="menu"` with no name is
   * announced as "menu" and nothing else, which tells a screen reader user
   * nothing about what they have just opened.
   */
  label?: string | undefined;

  /** Reported when an item is activated, at any level. */
  onAction?: ((id: string) => void) | undefined;

  /**
   * Which item is focused when the menu opens.
   *
   * `"last"` is what a trigger opened with the Up Arrow key should pass, since
   * that key means "the end of the list".
   *
   * @default "first"
   */
  initialFocus?: MenuInitialFocus | undefined;

  /** Where the surface sits relative to the anchor. @default "bottom" */
  placement?: MenuPlacement | undefined;

  /** Which edge of the anchor it lines up with, above or below it. @default "center" */
  align?: "start" | "center" | "end" | undefined;

  /**
   * `clear` puts an unseen layer over the page while the menu is open. It takes the press that closes the
   * menu, so that nothing under the pointer is pressed with it. For a menu in a row or a card that has a
   * press of its own.
   */
  backdrop?: "clear" | undefined;

  /** Gap between the anchor and the surface, in pixels. @default 4 */
  offset?: number | undefined;

  /** Close when Escape is pressed. @default true */
  closeOnEscape?: boolean | undefined;

  /** Close when a press lands outside both the menu and the anchor. @default true */
  closeOnOutsidePress?: boolean | undefined;

  /** Merged onto the component root. */
  className?: string | undefined;

  /** Replaces the built-in strings, for translation. `UIReloadConfigProvider` sets them for the whole app. */
  messages?: Messages | undefined;

  /** Extra class names per inner part, next to the stable `uir-menu__<part>` classes. */
  classNames?: PartClassNames<MenuPart> | undefined;

  /** Inline styles for the component root. Used sparingly. */
  style?: CSSProperties | undefined;

  /** Forwarded to the root. */
  ref?: Ref<HTMLDivElement> | undefined;
}

export type MenuProps = MenuOwnProps &
  Omit<HTMLAttributes<HTMLDivElement>, keyof MenuOwnProps | "children">;
