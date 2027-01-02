# Tree

Nested items that expand, for folders, categories and organisations.

```tsx
<Tree
  label="Folders"
  defaultExpanded={["work"]}
  items={[
    { id: "work", label: "Work", items: [{ id: "invoices", label: "Invoices" }] },
    { id: "home", label: "Home" },
  ]}
  onSelectedChange={(ids) => open(ids)}
/>
```

## Usage

- Items are nested through their own `items`. Every `id` is used once in the whole tree.
- `selectionMode="multiple"` draws a box in front of each item. A folder is checked with its contents, unless `cascade` is off.
- To load on demand, set `hasItems` on an item, listen to `onExpandedChange`, and set `loading` on it until its `items` are there.
- `onItemAction` opens an item for use, on `Enter` or a double click. Without it, those open and close the branch.
- `expandOnClick` lets a press anywhere on the row open it. `guides` draws lines down the branches.
- `endContent` holds a count, or a small button that works by itself.
- For the pages of an app, use `SideNav`. For actions, use a `Menu` with submenus.

## Props

| Prop               | Type                             | Default     | Notes                                                                                                                                                  |
| ------------------ | -------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `items`            | `readonly TreeItem[]`            | —           | The items, nested through their own `items`.                                                                                                           |
| `label`            | `string`                         | —           | What the tree holds: "Folders". Its accessible name.                                                                                                   |
| `expanded`         | `readonly string[]`              | —           | Ids of the open items, when you control them.                                                                                                          |
| `defaultExpanded`  | `readonly string[]`              | —           | Ids of the items that start open.                                                                                                                      |
| `onExpandedChange` | `((expanded: string[]) => void)` | —           | Called with every open id when one opens or closes.                                                                                                    |
| `selectionMode`    | `TreeSelectionMode`              | `"single"`  | `multiple` draws a box in front of each item.                                                                                                          |
| `selected`         | `readonly string[]`              | —           | Ids of the selected items, when you control them.                                                                                                      |
| `defaultSelected`  | `readonly string[]`              | —           | Ids of the items that start selected.                                                                                                                  |
| `onSelectedChange` | `((selected: string[]) => void)` | —           | Called with every selected id, in tree order.                                                                                                          |
| `cascade`          | `boolean`                        | `true`      | In `multiple` mode, ties an item to the ones inside it: checking a folder checks its contents, and a folder is checked when all of its contents are. * |
| `onItemAction`     | `((id: string) => void)`         | —           | Called when an item is opened for use: Enter, or a double click.                                                                                       |
| `onItemMove`       | `((move: TreeMove) => void)`     | —           | Lets the user move items. Pass the move to `moveTreeItem(items, move)` to get the new `items`.                                                         |
| `canMoveItem`      | `((move: TreeMove) => boolean)`  | —           | Whether a move is allowed. Every move is by default.                                                                                                   |
| `dragHandle`       | `boolean`                        | `false`     | Adds a handle to each row that can be moved, so that a finger can drag it. Only with `onItemMove`.                                                     |
| `expandOnClick`    | `boolean`                        | `false`     | Whether a press on a row also opens and closes it, not only a press on its arrow.                                                                      |
| `guides`           | `boolean`                        | `false`     | Draws lines from an item down to the ones inside it.                                                                                                   |
| `tone`             | `Tone`                           | `"primary"` | Colour of the selection.                                                                                                                               |
| `size`             | `Size`                           | `"md"`      | Height of the rows.                                                                                                                                    |
| `empty`            | `ReactNode`                      | —           | Shown when there are no items.                                                                                                                         |
| `messages`         | `Messages`                       | —           | Replaces the built-in strings, for translation.                                                                                                        |

`className`, `style`, `ref` and native attributes reach the root. `classNames` takes a class for each inner part.

## Design notes

Provenance is in `docs/references.md`.

- The arrow and the box are drawn for the pointer and hidden from screen readers, which use the keys.
- With `cascade`, `selected` holds the ids of folders and items alike.

## CSS contract

```
.uir-tree               data-size, data-empty, data-tone, data-guides, data-selection-mode
.uir-tree__label
.uir-tree__item         data-tree-id
.uir-tree__row          data-selected, data-disabled, data-dragging, data-drop (before | after | inside)
.uir-tree__toggle       data-open
.uir-tree__handle
.uir-tree__checkbox     data-state
.uir-tree__icon
.uir-tree__end-content
.uir-tree__group
.uir-tree__loading
```

Variables (read, never declared): `--uir-tree-guide`, `--uir-tree-hover`, `--uir-tree-icon`, `--uir-tree-indent`, `--uir-tree-on-selected`, `--uir-tree-radius`, `--uir-tree-row-height`, `--uir-tree-selected`.

## Keyboard

- The tree is one tab stop. `ArrowDown` and `ArrowUp` move through the open items, and `Home` and `End` go to the first and last.
- `ArrowRight` opens an item, or goes into it. `ArrowLeft` closes it, or goes to its parent. They swap in a right-to-left page.
- `Space` selects. `Enter` selects and opens the item for use.
- `*` opens every item beside this one.
- With `onItemMove`, `Alt` and an arrow key move the item: `ArrowUp` and `ArrowDown` among its siblings, `ArrowRight` into the item before it, `ArrowLeft` out of its parent. The new place is read out.
- Typing the first letters moves to the item that starts with them.

## Accessibility

- It is a `tree` with `treeitem`s, and says the level, whether an item is open, and whether it is selected or checked.
- A folder with some of its contents checked is `mixed`.
- Disabled items can be reached but not selected, so that people know they are there.
- When a branch closes around the focus, the focus goes to the item that closed.

## Gaps

- Moving with a finger needs `dragHandle`, because a finger scrolls everywhere else. One item moves at a time, whatever is selected.
- No renaming in place, and no virtual rows. Past a few thousand open items, load on demand.
