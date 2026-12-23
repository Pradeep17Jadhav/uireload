/**
 * The arithmetic of a tree: which rows are visible, and what a checked folder means.
 */

/** What this needs to know of an item. `TreeItem` has it. */
export interface TreeNode<T> {
  id: string;
  items?: readonly T[] | undefined;
  hasItems?: boolean | undefined;
  disabled?: boolean | undefined;
}

export interface FlatItem<T> {
  item: T;
  level: number;
  parent: string | null;
}

export const isParent = (item: TreeNode<unknown>): boolean =>
  (item.items !== undefined && item.items.length > 0) || item.hasItems === true;

/** Every item in tree order. With `expanded`, only those whose parents are all open. */
export function flatten<T extends TreeNode<T>>(
  items: readonly T[],
  expanded?: ReadonlySet<string>,
  level = 1,
  parent: string | null = null
): FlatItem<T>[] {
  return items.flatMap((item) => [
    { item, level, parent },
    ...(item.items !== undefined && (expanded === undefined || expanded.has(item.id))
      ? flatten(item.items, expanded, level + 1, item.id)
      : []),
  ]);
}

/** The items under one that stand for its state: those with nothing inside. Disabled ones keep theirs. */
function leaves<T extends TreeNode<T>>(item: T): T[] {
  if (item.items === undefined || item.items.length === 0) return [item];
  return item.items.flatMap(leaves);
}

export type CheckState = boolean | "mixed";

/** The state of every item, with a folder's taken from what is in it. */
export function checkStates<T extends TreeNode<T>>(
  items: readonly T[],
  selected: ReadonlySet<string>,
  cascade: boolean
): Map<string, CheckState> {
  const states = new Map<string, CheckState>();
  const visit = (item: T, inherited: boolean): CheckState => {
    const own = selected.has(item.id) || inherited;
    const inside = (item.items ?? []).map((child) => visit(child, cascade && own));
    let state: CheckState = own;
    if (cascade && inside.length > 0) {
      state = inside.every((child) => child === true)
        ? true
        : inside.some((child) => child !== false)
          ? "mixed"
          : false;
    }
    states.set(item.id, state);
    return state;
  };
  for (const item of items) visit(item, false);
  return states;
}

/** The selection after a press on one box. */
export function toggleChecked<T extends TreeNode<T>>(
  items: readonly T[],
  selected: ReadonlySet<string>,
  target: T,
  cascade: boolean
): string[] {
  const all = flatten(items).map((flat) => flat.item);
  if (!cascade) {
    const next = new Set(selected);
    if (!next.delete(target.id)) next.add(target.id);
    return all.filter((item) => next.has(item.id)).map((item) => item.id);
  }
  const states = checkStates(items, selected, true);
  const free = leavesToChange(target);
  /* A folder whose changeable contents are all checked is cleared. Any other press fills it. */
  const clear = free.every((leaf) => states.get(leaf.id) === true);
  const checked = new Set(
    all
      .filter((item) => (item.items ?? []).length === 0 && states.get(item.id) === true)
      .map((item) => item.id)
  );
  for (const leaf of free) {
    if (clear) checked.delete(leaf.id);
    else checked.add(leaf.id);
  }
  const after = checkStates(items, checked, true);
  return all.filter((item) => after.get(item.id) === true).map((item) => item.id);
}

function leavesToChange<T extends TreeNode<T>>(target: T): T[] {
  if (target.disabled === true) return [];
  if (target.items === undefined || target.items.length === 0) return leaves(target);
  return target.items.flatMap(leavesToChange);
}
