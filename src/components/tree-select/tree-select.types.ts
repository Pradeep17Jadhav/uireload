import type { ReactNode } from "react";
import type { Messages } from "../../i18n";
import type { PickFieldBase, PickFieldOwnProps, PickFieldPart } from "../../internal/pick-field";
import type { TreeItem } from "../tree";

/** Inner parts of a tree select, for `classNames` and `slotProps`. */
export type TreeSelectPart = PickFieldPart;

/**
 * What is reported when an item stands for everything in it:
 *
 * - `leaves`: the items with nothing inside.
 * - `top`: an item whose contents are all chosen, in place of them.
 * - `all`: both.
 */
export type TreeSelectValues = "leaves" | "top" | "all";

export interface TreeSelectOwnProps extends PickFieldOwnProps<TreeSelectPart> {
  /** The items to choose from, in the form that `Tree` takes. */
  items: readonly TreeItem[];
  /** Ids of the chosen items, controlled. One at most without `multiple`. */
  value?: readonly string[] | undefined;
  /** The value at first, when it is not controlled. @default [] */
  defaultValue?: readonly string[] | undefined;
  /** Called with the new value. */
  onValueChange?: ((value: string[]) => void) | undefined;
  /** Lets people choose more than one, with checkboxes and chips. @default false */
  multiple?: boolean | undefined;
  /** With `multiple`, an item stands for everything in it. @default true */
  cascade?: boolean | undefined;
  /** What is reported and shown as chips with `cascade`. @default "top" */
  valueItems?: TreeSelectValues | undefined;
  /** Lets an item with others inside be chosen, without `multiple`. @default true */
  parentsSelectable?: boolean | undefined;
  /** Shows a search over the tree. @default true */
  searchable?: boolean | undefined;
  /** The text of an item that the search looks at. Its label when that is text, and its id otherwise. */
  getItemText?: ((item: TreeItem) => string) | undefined;
  /** Shows the items around the chosen one too: "Asia / India". @default false */
  showPath?: boolean | undefined;
  /** What stands between the items of a path. @default " / " */
  separator?: string | undefined;
  /** Shows this many chips, and how many more there are. */
  maxVisibleChips?: number | undefined;
  /** Draws what is in a chip. */
  renderChip?: ((id: string, item: TreeItem | undefined) => ReactNode) | undefined;
  /** Shows a row that chooses everything, with `multiple`. @default false */
  showSelectAll?: boolean | undefined;
  /** Closes after a choice. By default it does without `multiple`. */
  closeOnSelect?: boolean | undefined;
  /** Ids of the open items, controlled. */
  expanded?: readonly string[] | undefined;
  /** Ids of the items that are open at first, or `"all"`. Those around the chosen ones by default. */
  defaultExpanded?: readonly string[] | "all" | undefined;
  /** Called when an item is opened or closed, such as to load what is in it. */
  onExpandedChange?: ((expanded: string[]) => void) | undefined;
  /** Draws lines between an item and what is in it. @default false */
  guides?: boolean | undefined;
  /** Replaces the built-in strings, for translation. */
  messages?: Messages | undefined;
}

export type TreeSelectProps = TreeSelectOwnProps & Omit<PickFieldBase, keyof TreeSelectOwnProps>;
