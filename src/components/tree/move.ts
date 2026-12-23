import type { TreeItem, TreeMove } from "./tree.types";

/** An item with the ids of the items around it, from the top. */
export interface Place {
  item: TreeItem;
  /** The list it is in. */
  siblings: readonly TreeItem[];
  index: number;
  parentId: string | null;
}

/** Finds an item and where it is. */
export function placeOf(
  items: readonly TreeItem[],
  id: string,
  parentId: string | null = null
): Place | undefined {
  for (const [index, item] of items.entries()) {
    if (item.id === id) return { item, siblings: items, index, parentId };
    const inside = placeOf(item.items ?? [], id, item.id);
    if (inside !== undefined) return inside;
  }
  return undefined;
}

/**
 * The items of a `Tree` after a move, as a new array. The old one is not changed.
 *
 * **Use when** handling `onItemMove`.
 *
 * **Note:** A move that makes no sense, such as an item into itself, gives the same items back.
 *
 * @example
 * ```tsx
 * import { useState } from "react";
 * import { moveTreeItem, Tree, type TreeItem } from "uireload/components/tree";
 *
 * function Folders({ start }: { start: TreeItem[] }) {
 *   const [items, setItems] = useState(start);
 *   return (
 *     <Tree
 *       label="Folders"
 *       items={items}
 *       onItemMove={(move) => setItems((now) => moveTreeItem(now, move))}
 *     />
 *   );
 * }
 * ```
 */
export function moveTreeItem(items: readonly TreeItem[], move: TreeMove): TreeItem[] {
  const from = placeOf(items, move.id);
  const intoItself =
    from !== undefined &&
    move.parentId !== null &&
    placeOf([from.item], move.parentId) !== undefined;
  const target = move.parentId === null ? null : placeOf(items, move.parentId);
  if (from === undefined || intoItself || target === undefined) return [...items];

  const without = (list: readonly TreeItem[]): TreeItem[] =>
    list
      .filter((item) => item.id !== move.id)
      .map((item) => (item.items === undefined ? item : { ...item, items: without(item.items) }));
  const put = (list: readonly TreeItem[]): TreeItem[] => [
    ...list.slice(0, move.index),
    from.item,
    ...list.slice(move.index),
  ];
  const insert = (list: readonly TreeItem[]): TreeItem[] =>
    list.map((item) => {
      if (item.id === move.parentId) return { ...item, items: put(item.items ?? []) };
      return item.items === undefined ? item : { ...item, items: insert(item.items) };
    });
  const rest = without(items);
  return move.parentId === null ? put(rest) : insert(rest);
}
