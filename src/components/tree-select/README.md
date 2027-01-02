# TreeSelect

A dropdown whose options are inside one another, such as departments, folders or categories.

```tsx
<TreeSelect
  label="Departments"
  multiple
  items={departments}
  value={chosen}
  onValueChange={setChosen}
/>
```

## Usage

- `items` are those of `Tree`. `value` is a list of ids, with one at most without `multiple`.
- With `multiple`, an item stands for everything in it. `valueItems` says what is reported for that: the `top` item, its `leaves`, or `all`. `cascade={false}` keeps every item apart.
- `parentsSelectable={false}` for a choice that has to go to the end.
- To load items when they are opened, give them `hasItems` and listen to `onExpandedChange`.
- `showPath` writes the way to an item, and `maxVisibleChips` keeps the field short.
- For a flat list use `Select` or `MultiCombobox`, for the same few steps everywhere `CascadeSelect`.

## Props

| Prop                | Type                                          | Default     | Notes                                                                                            |
| ------------------- | --------------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------ |
| `items`             | `readonly TreeItem[]`                         | —           | The items to choose from, in the form that `Tree` takes.                                         |
| `value`             | `readonly string[]`                           | —           | Ids of the chosen items, controlled. One at most without `multiple`.                             |
| `defaultValue`      | `readonly string[]`                           | `[]`        | The value at first, when it is not controlled.                                                   |
| `onValueChange`     | `((value: string[]) => void)`                 | —           | Called with the new value.                                                                       |
| `multiple`          | `boolean`                                     | `false`     | Lets people choose more than one, with checkboxes and chips.                                     |
| `cascade`           | `boolean`                                     | `true`      | With `multiple`, an item stands for everything in it.                                            |
| `valueItems`        | `TreeSelectValues`                            | `"top"`     | What is reported and shown as chips with `cascade`.                                              |
| `parentsSelectable` | `boolean`                                     | `true`      | Lets an item with others inside be chosen, without `multiple`.                                   |
| `searchable`        | `boolean`                                     | `true`      | Shows a search over the tree.                                                                    |
| `getItemText`       | `((item: TreeItem) => string)`                | —           | The text of an item that the search looks at. Its label when that is text, and its id otherwise. |
| `showPath`          | `boolean`                                     | `false`     | Shows the items around the chosen one too: "Asia / India".                                       |
| `separator`         | `string`                                      | `" / "`     | What stands between the items of a path.                                                         |
| `maxVisibleChips`   | `number`                                      | —           | Shows this many chips, and how many more there are.                                              |
| `renderChip`        | `((id: string, item: TreeItem) => ReactNode)` | —           | Draws what is in a chip.                                                                         |
| `showSelectAll`     | `boolean`                                     | `false`     | Shows a row that chooses everything, with `multiple`.                                            |
| `closeOnSelect`     | `boolean`                                     | —           | Closes after a choice. By default it does without `multiple`.                                    |
| `expanded`          | `readonly string[]`                           | —           | Ids of the open items, controlled.                                                               |
| `defaultExpanded`   | `readonly string[] \| "all"`                  | —           | Ids of the items that are open at first, or `"all"`. Those around the chosen ones by default.    |
| `onExpandedChange`  | `((expanded: string[]) => void)`              | —           | Called when an item is opened or closed, such as to load what is in it.                          |
| `guides`            | `boolean`                                     | `false`     | Draws lines between an item and what is in it.                                                   |
| `messages`          | `Messages`                                    | —           | Replaces the built-in strings, for translation.                                                  |
| `label`             | `ReactNode`                                   | —           | Shown above the field, and names it.                                                             |
| `floatingLabel`     | `boolean`                                     | `false`     | The label rests in the box and moves up onto the edge, as in an outlined `Textbox`.              |
| `helperText`        | `ReactNode`                                   | —           | Shown below the field.                                                                           |
| `placeholder`       | `string`                                      | —           | Shown while nothing is chosen.                                                                   |
| `invalid`           | `boolean`                                     | —           | Marks the value as wrong. Say why in the helper text.                                            |
| `status`            | `FieldStatus`                                 | —           | Colours the field, and says so in front of the helper text.                                      |
| `required`          | `boolean`                                     | —           | The form is not sent without a value.                                                            |
| `disabled`          | `boolean`                                     | —           | Cannot be used, and is not sent with a form.                                                     |
| `readOnly`          | `boolean`                                     | `false`     | Shows the value, and does not let it be changed.                                                 |
| `clearable`         | `boolean`                                     | `true`      | Shows a button that takes the choice away.                                                       |
| `loading`           | `boolean`                                     | `false`     | Shows that the options are on their way.                                                         |
| `startAdornment`    | `ReactNode`                                   | —           | An icon in front of the value.                                                                   |
| `footer`            | `ReactNode`                                   | —           | Shown under the options, such as a button that adds one.                                         |
| `noOptionsText`     | `ReactNode`                                   | —           | Text when a search finds nothing, or there are no options.                                       |
| `searchPlaceholder` | `string`                                      | —           | Text in the empty search field.                                                                  |
| `open`              | `boolean`                                     | —           | Whether the options are shown, controlled.                                                       |
| `defaultOpen`       | `boolean`                                     | `false`     | Whether it is open at first, when it is not controlled.                                          |
| `onOpenChange`      | `((open: boolean) => void)`                   | —           | Called with the new state when it opens or closes.                                               |
| `variant`           | `"outline" \| "soft"`                         | `"outline"` | `soft` has a ground in place of a border. `filled` is its older name.                            |
| `tone`              | `Tone`                                        | `"primary"` | Colour, by meaning.                                                                              |
| `size`              | `Size`                                        | `"md"`      | Size of the component.                                                                           |
| `fullWidth`         | `boolean`                                     | `false`     | Takes the width of what it is in.                                                                |
| `name`              | `string`                                      | —           | Name of the field in a form.                                                                     |
| `slotProps`         | `PartSlotProps<TreeSelectPart>`               | —           | Native attributes per inner part.                                                                |

`className` and `style` go to the root. `ref` and native attributes reach the button that opens the options. `classNames` takes a class for each inner part, and `slotProps` its attributes.

## Design notes

Provenance is in `docs/references.md`.

- The search keeps the items around what it finds, and ignores case and accents.
- What is chosen but not found stays chosen.
- With `name`, the form gets one entry for each id.

## CSS contract

```
.uir-tree-select                data-disabled, data-floating-label, data-full-width, data-invalid, data-multiple, data-open, data-size, data-status, data-tone, data-variant
.uir-tree-select__label
.uir-tree-select__required
.uir-tree-select__control
.uir-tree-select__validity
.uir-tree-select__trigger
.uir-tree-select__adornment
.uir-tree-select__value         data-empty
.uir-tree-select__chip
.uir-tree-select__chip-label
.uir-tree-select__chip-remove
.uir-tree-select__more
.uir-tree-select__clear
.uir-tree-select__chevron
.uir-tree-select__helper
.uir-tree-select__search-row
.uir-tree-select__search
.uir-tree-select__panel
.uir-tree-select__note
.uir-tree-select__footer
.uir-tree-select__all
.uir-tree-select__popup
```

Variables (read, never declared): `--uir-tree-select-border`, `--uir-tree-select-border-hover`, `--uir-tree-select-chip-fill`, `--uir-tree-select-chip-radius`, `--uir-tree-select-chip-text`, `--uir-tree-select-fill`, `--uir-tree-select-max-height`, `--uir-tree-select-radius`, `--uir-tree-select-ring`.

With `floatingLabel`, the outline and the focus ring are drawn by `FloatingNotch` (`src/internal`), which cuts a gap for
the label, so nothing has to be painted behind it. The same variables colour them. The control then carries
`data-floating-notch`, `data-notch-raised` and `data-notch-inert`, and `data-notch-plain` with `variant="soft"`.

## Keyboard

- `ArrowDown`, `ArrowUp`, `Enter` and `Space` open it. Typing a letter opens it and searches.
- In the search, `ArrowDown` goes to the tree and `Enter` chooses the first match.
- In the tree, the arrow keys move, open and close. `Enter` or `Space` chooses.
- `Backspace` on the field takes the last chip off.
- `Escape` empties the search, then closes. `Tab` goes on from the field.

## On phones and tablets

- The field, its small buttons and the rows of the list are larger on a touch screen, and its text is at least 16px.
- The list opens at the side with more room and is never higher than that, so it does not cover the field or go under
  the keyboard.

## Accessibility

- The field is a button that says its label and what is chosen.
- The options are a `tree` in a `dialog`, with the roles and states of `Tree`.
- The number of chosen items is read out after each change.
- Inside a `FormField` it takes the label, the error and the required mark from it.

## Gaps

- The buttons on the chips are for the mouse and touch. The tree and `Backspace` do the same.
