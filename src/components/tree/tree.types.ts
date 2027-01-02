import type { CSSProperties, HTMLAttributes, ReactNode, Ref } from "react";
import type { Size, Tone } from "../../foundations";
import type { Messages } from "../../i18n";
import type { PartClassNames } from "../../types";

/** One row of a tree, with the rows inside it. */
export interface TreeItem {
  /** Identifies the item in `selected`, `expanded` and the callbacks. */
  id: string;
  /** The item's text. Typing its first letters moves to it. */
  label: ReactNode;
  /** An icon before the text. */
  icon?: ReactNode | undefined;
  /** An icon to swap in while the item is open, such as an open folder. */
  expandedIcon?: ReactNode | undefined;
  /** Something at the end of the row, such as a count. */
  endContent?: ReactNode | undefined;
  /** Keeps the item from being selected or opened. It can still be reached with the arrow keys. */
  disabled?: boolean | undefined;
  /** The items inside this one. */
  items?: readonly TreeItem[] | undefined;
  /** Shows the arrow before the items are there, to load them when the item is first opened. */
  hasItems?: boolean | undefined;
  /** Shows that the items inside are on their way. */
  loading?: boolean | undefined;
}

/** A move of one item of a tree. */
export interface TreeMove {
  /** The item that moves. */
  id: string;
  /** The item it goes into, or `null` for the top level. */
  parentId: string | null;
  /** Its place among the items there, counted from 0 without the item itself. */
  index: number;
}

/** How items are selected in a tree. */
export type TreeSelectionMode = "none" | "single" | "multiple";

/** Inner parts of a tree, for `classNames`. */
export type TreePart =
  | "root"
  | "item"
  | "row"
  | "toggle"
  | "handle"
  | "checkbox"
  | "icon"
  | "label"
  | "end-content"
  | "group"
  | "loading";

export interface TreeOwnProps {
  /** The items, nested through their own `items`. */
  items: readonly TreeItem[];
  /** What the tree holds: "Folders". Its accessible name. */
  label?: string | undefined;
  /** Ids of the open items, when you control them. */
  expanded?: readonly string[] | undefined;
  /** Ids of the items that start open. */
  defaultExpanded?: readonly string[] | undefined;
  /** Called with every open id when one opens or closes. */
  onExpandedChange?: ((expanded: string[]) => void) | undefined;
  /** `multiple` draws a box in front of each item. @default "single" */
  selectionMode?: TreeSelectionMode | undefined;
  /** Ids of the selected items, when you control them. */
  selected?: readonly string[] | undefined;
  /** Ids of the items that start selected. */
  defaultSelected?: readonly string[] | undefined;
  /** Called with every selected id, in tree order. */
  onSelectedChange?: ((selected: string[]) => void) | undefined;
  /**
   * In `multiple` mode, ties an item to the ones inside it: checking a folder checks its contents, and a
   * folder is checked when all of its contents are.
   *
   * @default true
   */
  cascade?: boolean | undefined;
  /** Called when an item is opened for use: Enter, or a double click. */
  onItemAction?: ((id: string) => void) | undefined;
  /**
   * Lets the user move items, by dragging a row or with Alt and an arrow key: up and down among its
   * siblings, forward into the one before it, and back out of its parent. Pass the move to `moveTreeItem` to
   * get the new `items`.
   */
  onItemMove?: ((move: TreeMove) => void) | undefined;
  /** Whether a move is allowed. Every move is by default. */
  canMoveItem?: ((move: TreeMove) => boolean) | undefined;
  /**
   * Adds a handle to each row that can be moved, so that a finger can drag it. Anywhere else a finger scrolls.
   * Only with `onItemMove`. @default false
   */
  dragHandle?: boolean | undefined;
  /** Whether a press on a row also opens and closes it, not only a press on its arrow. @default false */
  expandOnClick?: boolean | undefined;
  /** Draws lines from an item down to the ones inside it. @default false */
  guides?: boolean | undefined;
  /** Colour of the selection. @default "primary" */
  tone?: Tone | undefined;
  /** Height of the rows. @default "md" */
  size?: Size | undefined;
  /** Shown when there are no items. */
  empty?: ReactNode | undefined;
  /** Replaces the built-in strings, for translation. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<TreePart> | undefined;
  /** Merged onto the root. */
  className?: string | undefined;
  /** Inline styles for the root. */
  style?: CSSProperties | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLUListElement> | undefined;
}

export type TreeProps = TreeOwnProps &
  Omit<HTMLAttributes<HTMLUListElement>, keyof TreeOwnProps | "children">;
