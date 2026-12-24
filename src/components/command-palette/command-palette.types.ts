import type { HTMLAttributes, MouseEvent, ReactNode, Ref } from "react";
import type { Size } from "../../foundations";
import type { Messages } from "../../i18n";
import type { PartClassNames } from "../../types";

/** One more thing to do with an item, at the end of its row. */
export interface CommandAction {
  /** Stable identity, and unique in its item. */
  id: string;
  /** What it does, short: "Copy link". Read out after the label of the item. */
  label: string;
  /** Drawn in place of the label. */
  icon?: ReactNode;
  /** Marks it as the one in use, such as the open view. */
  current?: boolean | undefined;
  /** Called when it is chosen, and `onSelect` of the item is not. */
  onSelect?: (() => void) | undefined;
}

/** Something to do, or somewhere to go. */
export interface CommandItem {
  /** Stable identity, and unique among all items, also those inside others. */
  id: string;
  /** What it does: "New invoice". */
  label: string;
  /** More about it, in smaller type. Searched too. */
  description?: string | undefined;
  /** An icon before the label. */
  icon?: ReactNode;
  /** The heading it stands under. */
  group?: string | undefined;
  /** Other words people search for. */
  keywords?: readonly string[] | undefined;
  /** Its key, shown at the end: `"mod+s"`. `bindShortcuts` makes it work. */
  shortcut?: string | undefined;
  /** At the end of the row, such as a `Badge` or a date. */
  endAdornment?: ReactNode;
  /** Makes it a link. */
  href?: string | undefined;
  /** Shown, and cannot be chosen. */
  disabled?: boolean | undefined;
  /** Draws it as something that cannot be undone. */
  destructive?: boolean | undefined;
  /** Opens a list of its own in place of this one: "Change theme" and then the themes. */
  items?: readonly CommandItem[] | undefined;
  /** More to do with it, at the end of the row: a press, or the right arrow key and Enter. */
  actions?: readonly CommandAction[] | undefined;
  /** Stays open after it. */
  keepOpen?: boolean | undefined;
  /** Called when it is chosen. */
  onSelect?: (() => void) | undefined;
}

/** Inner parts of a command palette, for `classNames`. */
export type CommandPalettePart =
  | "root"
  | "header"
  | "input"
  | "page"
  | "body"
  | "listbox"
  | "group"
  | "heading"
  | "option"
  | "icon"
  | "label"
  | "description"
  | "shortcut"
  | "action"
  | "preview"
  | "empty"
  | "footer";

export interface CommandPaletteOwnProps {
  /** What there is to do, in order. */
  items: readonly CommandItem[];
  /**
   * `dialog` opens over the page. `inline` draws it where it stands, and it is always open.
   *
   * @default "dialog"
   */
  display?: "dialog" | "inline" | undefined;
  /** Whether it is open, when controlled. */
  open?: boolean | undefined;
  /** Whether it is open at first, when it is not controlled. @default false */
  defaultOpen?: boolean | undefined;
  /** Called with the new state when it opens or closes. */
  onOpenChange?: ((open: boolean) => void) | undefined;
  /** The key that opens and closes it. `null` for none. @default "mod+k" */
  hotkey?: string | null | undefined;
  /** Makes the `shortcut` of each item with an `onSelect` or `href` of its own work on the page, while this is closed. @default false */
  bindShortcuts?: boolean | undefined;
  /**
   * Called with any item that is chosen, after its own `onSelect`. For a link, `event.preventDefault()`
   * lets your router take over. `action` is there when one of its `actions` was chosen.
   */
  onSelect?:
    | ((item: CommandItem, event: MouseEvent<HTMLElement>, action?: CommandAction) => void)
    | undefined;

  /** What is searched for, when controlled. */
  query?: string | undefined;
  /** Called as the user types. For results from a server, with `filter={false}`. */
  onQueryChange?: ((query: string) => void) | undefined;
  /**
   * `false` shows `items` as they are, because they are the results already. A function decides whether an
   * item fits.
   *
   * @default true
   */
  filter?: boolean | ((item: CommandItem, query: string) => boolean) | undefined;
  /** Finds items inside other items too, and shows where they are. @default true */
  searchInside?: boolean | undefined;
  /** Most results shown at once. @default 100 */
  maxResults?: number | undefined;
  /** Results are on their way. @default false */
  loading?: boolean | undefined;
  /** Ids of items shown first, under "Recent", while nothing is searched for. */
  recent?: readonly string[] | undefined;
  /** In place of "Nothing found". A function gets what was searched for. */
  empty?: ReactNode | ((query: string) => ReactNode);

  /** Draws more about the highlighted item, beside the list where there is room. */
  renderPreview?: ((item: CommandItem) => ReactNode) | undefined;
  /** Under the list. The keys that work there by default, and `null` for nothing. */
  footer?: ReactNode;
  /** The words in the empty field. */
  placeholder?: string | undefined;
  /** Its accessible name. "Commands" by default. */
  label?: string | undefined;
  /** Size of the component. @default "md" */
  size?: Size | undefined;
  /** Replaces the built-in strings, for translation. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<CommandPalettePart> | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLDivElement> | undefined;
}

export type CommandPaletteProps = CommandPaletteOwnProps &
  Omit<HTMLAttributes<HTMLDivElement>, keyof CommandPaletteOwnProps | "children">;
