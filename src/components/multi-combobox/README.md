# MultiCombobox

A field to choose several options from a list, by typing. The choices show as chips.

```tsx
<MultiCombobox
  label="Reviewers"
  options={[
    { value: "asha", label: "Asha Rao", group: "Design" },
    { value: "vikram", label: "Vikram Shah", group: "Engineering" },
  ]}
  value={reviewers}
  onValueChange={setReviewers}
/>
```

## Usage

- `value` is an array of options and not of ids. Any kind of option works: `getOptionLabel`, `getOptionKey`, `getOptionDisabled` and `getOptionGroup` read it.
- The list filters by label and description. To search on a server, pass `filterOptions={(options) => options}`, listen to `onInputChange` and set `loading`.
- `onCreateOption` turns text into a new option. With `separators={[","]}` a comma adds it, and a pasted list adds each part.
- `maxSelected` stops at a number. `maxVisibleChips` replaces the rest with "+3 more" while the field is not in use.
- `showSelectAll` adds a row that chooses everything listed. `hideSelected` leaves chosen options out of the list.
- `renderOption` and `renderChip` draw the content. The roles and keys stay.
- For one choice use `Combobox`, for a handful of options a few `Checkbox`es.

## Props

| Prop                | Type                                                            | Default        | Notes                                                                                                                               |
| ------------------- | --------------------------------------------------------------- | -------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `options`           | `readonly T[]`                                                  | —              | Everything that can be chosen.                                                                                                      |
| `value`             | `readonly T[]`                                                  | —              | The chosen options, when controlled.                                                                                                |
| `defaultValue`      | `readonly T[]`                                                  | —              | The options chosen to start with, when uncontrolled.                                                                                |
| `onValueChange`     | `((value: T[]) => void)`                                        | —              | Called with the chosen options, in the order they were chosen.                                                                      |
| `inputValue`        | `string`                                                        | —              | The typed text, when controlled.                                                                                                    |
| `onInputChange`     | `((text: string, reason: ComboboxInputReason) => void)`         | —              | Called with the typed text and why it changed: `"input"`, `"select"`, `"clear"` or `"reset"`. Use it to load options from a server. |
| `getOptionLabel`    | `((option: T) => string)`                                       | —              | Text of an option. Its `label` by default.                                                                                          |
| `getOptionKey`      | `((option: T) => string)`                                       | —              | Identity of an option. Its `value` by default, or its label.                                                                        |
| `getOptionDisabled` | `((option: T) => boolean)`                                      | —              | Whether an option is off. Its `disabled` by default.                                                                                |
| `getOptionGroup`    | `((option: T) => string \| undefined)`                          | —              | Heading for an option. Its `group` by default. Options of one group are listed together.                                            |
| `filterOptions`     | `((options: readonly T[], inputValue: string) => readonly T[])` | —              | Narrows the options for the typed text. Return them all when a server has filtered them already.                                    |
| `renderOption`      | `((option: T, state: MultiComboboxOptionState) => ReactNode)`   | —              | Draws the content of a row.                                                                                                         |
| `highlightMatches`  | `boolean`                                                       | `false`        | Marks the letters that were typed in each option.                                                                                   |
| `renderChip`        | `((option: T, state: MultiComboboxChipState) => ReactNode)`     | —              | Draws the content of a chip, in place of its text and remove button.                                                                |
| `onCreateOption`    | `((text: string) => T \| undefined)`                            | —              | Makes an option from text that matches none, which adds a "create" row to the list. Return `undefined` to turn the text down.       |
| `separators`        | `readonly string[]`                                             | —              | Characters that add the text before them, such as `[","]`. Pasted lists are split by them too.                                      |
| `maxSelected`       | `number`                                                        | —              | Most options that can be chosen.                                                                                                    |
| `maxVisibleChips`   | `number`                                                        | —              | Chips shown while the field is not in use. The rest are counted: "+3 more".                                                         |
| `hideSelected`      | `boolean`                                                       | `false`        | Leaves chosen options out of the list.                                                                                              |
| `showSelectAll`     | `boolean`                                                       | `false`        | Adds a row that chooses every listed option.                                                                                        |
| `closeOnSelect`     | `boolean`                                                       | `false`        | Closes the list after each choice.                                                                                                  |
| `keepInputOnSelect` | `boolean`                                                       | `false`        | Keeps the typed text after a choice, to choose several matches in a row.                                                            |
| `clearable`         | `boolean`                                                       | `true`         | Shows a button that removes every choice.                                                                                           |
| `openOnFocus`       | `boolean`                                                       | `false`        | Opens the list as soon as the field gets focus.                                                                                     |
| `loading`           | `boolean`                                                       | `false`        | Says that options are on their way.                                                                                                 |
| `noOptionsText`     | `ReactNode`                                                     | `"No options"` | Shown when nothing matches.                                                                                                         |
| `loadingText`       | `ReactNode`                                                     | `"Loading"`    | Shown while loading.                                                                                                                |
| `label`             | `ReactNode`                                                     | —              | Visible label.                                                                                                                      |
| `floatingLabel`     | `boolean`                                                       | `false`        | The label rests in the box and moves up onto the edge, as in an outlined `Textbox`.                                                 |
| `helperText`        | `ReactNode`                                                     | —              | Help or error text under the field.                                                                                                 |
| `invalid`           | `boolean`                                                       | `false`        | Marks the field as having a problem.                                                                                                |
| `status`            | `"warning" \| "success" \| "info"`                              | —              | Something to say about the value that is not an error. Put the reason in `helperText`. `invalid` goes before it.                    |
| `startAdornment`    | `ReactNode`                                                     | —              | Decorative content before the chips, such as an icon.                                                                               |
| `tone`              | `Tone`                                                          | `"primary"`    | Colour of the chips and the focus ring.                                                                                             |
| `size`              | `Size`                                                          | `"md"`         | Size of the field.                                                                                                                  |
| `fullWidth`         | `boolean`                                                       | `false`        | Fills the width of the container.                                                                                                   |
| `menuMaxHeight`     | `number \| string`                                              | —              | Tallest the list gets before it scrolls. A number is pixels.                                                                        |
| `name`              | `string`                                                        | —              | Submits the key of every chosen option under this name.                                                                             |
| `messages`          | `Messages`                                                      | —              | Replaces the built-in strings, by key.                                                                                              |
| `slotProps`         | `PartSlotProps<MultiComboboxPart>`                              | —              | Extra props per inner part.                                                                                                         |

`className` and `style` go to the root. `ref` and native attributes reach the input. `classNames` takes a class for each inner part, and `slotProps` its attributes.

## Design notes

Provenance is in `docs/references.md`.

- Chosen options are marked with a box as well as a colour.
- With `name`, the form gets one entry for each chosen option, with its key.

## CSS contract

```
.uir-multi-combobox                      data-size, data-tone, data-open, data-loading, data-invalid, data-status, data-disabled, data-floating-label, data-full-width
.uir-multi-combobox__check               data-state
.uir-multi-combobox__option-label
.uir-multi-combobox__plus
.uir-multi-combobox__option-copy
.uir-multi-combobox__option-description
.uir-multi-combobox__option              data-active, data-selected, data-disabled, data-kind, data-index
.uir-multi-combobox__label
.uir-multi-combobox__required
.uir-multi-combobox__control             data-filled
.uir-multi-combobox__adornment
.uir-multi-combobox__values
.uir-multi-combobox__chips
.uir-multi-combobox__chip
.uir-multi-combobox__chip-label
.uir-multi-combobox__chip-remove         data-chip-remove
.uir-multi-combobox__more
.uir-multi-combobox__input
.uir-multi-combobox__actions
.uir-multi-combobox__button
.uir-multi-combobox__toggle
.uir-multi-combobox__helper
.uir-multi-combobox__popover
.uir-multi-combobox__listbox
.uir-multi-combobox__group
.uir-multi-combobox__group-label
.uir-multi-combobox__status
```

Variables (read, never declared): `--uir-multi-combobox-active`, `--uir-multi-combobox-border`, `--uir-multi-combobox-border-hover`, `--uir-multi-combobox-chip-fill`, `--uir-multi-combobox-chip-radius`, `--uir-multi-combobox-chip-text`, `--uir-multi-combobox-fill`, `--uir-multi-combobox-input-min`, `--uir-multi-combobox-menu-max-height`, `--uir-multi-combobox-radius`, `--uir-multi-combobox-ring`.

With `floatingLabel`, the outline and the focus ring are drawn by `FloatingNotch` (`src/internal`), which cuts a gap for
the label, so nothing has to be painted behind it. The same variables colour them. The control then carries
`data-floating-notch`, `data-notch-raised` and `data-notch-inert`.

## Keyboard

- `ArrowDown` and `ArrowUp` move through the list, and open it. `Home` and `End` move in the text.
- `Enter` chooses or takes out the active option. While typing, the best match is active.
- `Backspace` in an empty field removes the last chip.
- `ArrowLeft` at the start of the text goes to the chips. There, the arrow keys move and `Backspace` or `Delete` removes.
- `Escape` closes the list, and `Tab` leaves the field.

## On phones and tablets

- The field, its small buttons and the rows of the list are larger on a touch screen, and its text is at least 16px.
- The list opens at the side with more room and is never higher than that, so it does not cover the field or go under
  the keyboard.

## Accessibility

- A `status` has an icon and a word as well as a colour: "Warning: Looks unusual". With no `helperText` the word is shown.
- The input is a `combobox` and the list a `listbox` that takes more than one choice. The focus stays in the input.
- The chips are a list, and each has a button to remove it.
- After each change the number of chosen options is read out.
- Inside a `FormField` it takes the label, the error and the required mark from it.

## Gaps

- The list is not virtual. Past a few hundred options, filter them on the server.
