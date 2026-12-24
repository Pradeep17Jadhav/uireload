/** The `data-` attributes among the fields of an item, for the element the item is drawn as. */
export function dataAttributes(item: object): Record<`data-${string}`, string> {
  return Object.fromEntries(Object.entries(item).filter(([name]) => name.startsWith("data-")));
}
