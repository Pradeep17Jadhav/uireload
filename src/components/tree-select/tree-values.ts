import { checkStates, flatten, isParent } from "../../internal/tree-selection";
import type { TreeItem } from "../tree";
import type { TreeSelectValues } from "./tree-select.types";

/** Ids of the items around one, from the outside in. */
export function pathTo(items: readonly TreeItem[], id: string): TreeItem[] | null {
  for (const item of items) {
    if (item.id === id) return [item];
    const inside = item.items === undefined ? null : pathTo(item.items, id);
    if (inside !== null) return [item, ...inside];
  }
  return null;
}

/** Ids of every item that has others inside. */
export const parentIds = (items: readonly TreeItem[]): string[] =>
  flatten(items)
    .filter(({ item }) => isParent(item))
    .map(({ item }) => item.id);

/** The items that match, those around them, and everything inside them. */
export function filterTree(
  items: readonly TreeItem[],
  matches: (item: TreeItem) => boolean
): TreeItem[] {
  return items.flatMap((item) => {
    if (matches(item)) return [item];
    const inside = filterTree(item.items ?? [], matches);
    return inside.length > 0 ? [{ ...item, items: inside }] : [];
  });
}

/** The chosen items in the form that is reported. Ids that are in no item are kept. */
export function reported(
  items: readonly TreeItem[],
  chosen: readonly string[],
  form: TreeSelectValues
): string[] {
  const states = checkStates(items, new Set(chosen), true);
  const result: string[] = chosen.filter((id) => !states.has(id));
  const visit = (item: TreeItem): void => {
    const full = states.get(item.id) === true;
    const inside = item.items ?? [];
    if (full && (inside.length === 0 || form !== "leaves")) result.push(item.id);
    if (full && form === "top") return;
    inside.forEach(visit);
  };
  items.forEach(visit);
  return result;
}

/**
 * The choice after a press in a tree that shows only a part of the items. What is not shown stays as it was.
 */
export function mergeChosen(
  items: readonly TreeItem[],
  shown: readonly TreeItem[],
  chosen: readonly string[],
  next: readonly string[],
  cascade: boolean
): string[] {
  const visible = new Set(flatten(shown).map(({ item }) => item.id));
  if (!cascade) return [...chosen.filter((id) => !visible.has(id)), ...next];
  /* A folder is only what is in it, and the tree may not show all of that. */
  const isLeaf = new Set(
    flatten(items)
      .filter(({ item }) => (item.items ?? []).length === 0)
      .map(({ item }) => item.id)
  );
  return [
    ...reported(items, chosen, "leaves").filter((id) => !visible.has(id)),
    ...next.filter((id) => isLeaf.has(id)),
  ];
}
