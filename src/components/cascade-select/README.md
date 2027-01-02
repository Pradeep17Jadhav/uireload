# CascadeSelect

A dropdown in steps, where each choice opens the options of the next: country, state, city.

```tsx
<CascadeSelect
  label="City"
  levels={["Country", "State", "City"]}
  options={places}
  value={place}
  onValueChange={setPlace}
/>
```

## Usage

- `value` is the whole way: a list with one value for each step.
- `levels` names the steps. `showLevels` shows the names above the columns.
- `loadOptions` brings the next step for an option with `hasOptions`, once. When it fails, pressing the option tries again.
- `parentsSelectable` lets people stop at any step.
- `expandOn="hover"` opens the next step under the mouse.
- To choose several, or when the steps are not the same everywhere, use `TreeSelect`.

## Props

| Prop                | Type                                                                                  | Default     | Notes                                                                                                |
| ------------------- | ------------------------------------------------------------------------------------- | ----------- | ---------------------------------------------------------------------------------------------------- |
| `options`           | `readonly CascadeSelectOption[]`                                                      | —           | The options of the first step, each with those of the next one inside.                               |
| `value`             | `readonly string[]`                                                                   | —           | The value of each step, from the first on, controlled. Empty when nothing is chosen.                 |
| `defaultValue`      | `readonly string[]`                                                                   | `[]`        | The value at first, when it is not controlled.                                                       |
| `onValueChange`     | `((value: string[], path: CascadeSelectOption[]) => void)`                            | —           | Called with the values, and with the options they belong to.                                         |
| `loadOptions`       | `((path: readonly CascadeSelectOption[]) => Promise<readonly CascadeSelectOption[]>)` | —           | Brings the options of one that has `hasOptions`. Gets the options that lead to it.                   |
| `parentsSelectable` | `boolean`                                                                             | `false`     | Lets people stop at any step, and not only at the last one.                                          |
| `expandOn`          | `"click" \| "hover"`                                                                  | `"click"`   | What opens the next step. Touch and keyboard always press.                                           |
| `display`           | `"path" \| "last"`                                                                    | `"path"`    | What the field shows: every step, or the last one.                                                   |
| `separator`         | `string`                                                                              | `" / "`     | What stands between the steps.                                                                       |
| `renderValue`       | `((path: readonly CascadeSelectOption[]) => ReactNode)`                               | —           | Draws what the field shows.                                                                          |
| `searchable`        | `boolean`                                                                             | `false`     | Shows a search over all steps that are loaded.                                                       |
| `levels`            | `readonly string[]`                                                                   | —           | Names of the steps: `["Country", "State", "City"]`. For screen readers, and shown with `showLevels`. |
| `showLevels`        | `boolean`                                                                             | `false`     | Shows the names of the steps above the columns.                                                      |
| `messages`          | `Messages`                                                                            | —           | Replaces the built-in strings, for translation.                                                      |
| `label`             | `ReactNode`                                                                           | —           | Shown above the field, and names it.                                                                 |
| `floatingLabel`     | `boolean`                                                                             | `false`     | The label rests in the box and moves up onto the edge, as in an outlined `Textbox`.                  |
| `helperText`        | `ReactNode`                                                                           | —           | Shown below the field.                                                                               |
| `placeholder`       | `string`                                                                              | —           | Shown while nothing is chosen.                                                                       |
| `invalid`           | `boolean`                                                                             | —           | Marks the value as wrong. Say why in the helper text.                                                |
| `status`            | `FieldStatus`                                                                         | —           | Colours the field, and says so in front of the helper text.                                          |
| `required`          | `boolean`                                                                             | —           | The form is not sent without a value.                                                                |
| `disabled`          | `boolean`                                                                             | —           | Cannot be used, and is not sent with a form.                                                         |
| `readOnly`          | `boolean`                                                                             | `false`     | Shows the value, and does not let it be changed.                                                     |
| `clearable`         | `boolean`                                                                             | `true`      | Shows a button that takes the choice away.                                                           |
| `loading`           | `boolean`                                                                             | `false`     | Shows that the options are on their way.                                                             |
| `startAdornment`    | `ReactNode`                                                                           | —           | An icon in front of the value.                                                                       |
| `footer`            | `ReactNode`                                                                           | —           | Shown under the options, such as a button that adds one.                                             |
| `noOptionsText`     | `ReactNode`                                                                           | —           | Text when a search finds nothing, or there are no options.                                           |
| `searchPlaceholder` | `string`                                                                              | —           | Text in the empty search field.                                                                      |
| `open`              | `boolean`                                                                             | —           | Whether the options are shown, controlled.                                                           |
| `defaultOpen`       | `boolean`                                                                             | `false`     | Whether it is open at first, when it is not controlled.                                              |
| `onOpenChange`      | `((open: boolean) => void)`                                                           | —           | Called with the new state when it opens or closes.                                                   |
| `variant`           | `"outline" \| "soft"`                                                                 | `"outline"` | `soft` has a ground in place of a border. `filled` is its older name.                                |
| `tone`              | `Tone`                                                                                | `"primary"` | Colour, by meaning.                                                                                  |
| `size`              | `Size`                                                                                | `"md"`      | Size of the component.                                                                               |
| `fullWidth`         | `boolean`                                                                             | `false`     | Takes the width of what it is in.                                                                    |
| `name`              | `string`                                                                              | —           | Name of the field in a form.                                                                         |
| `slotProps`         | `PartSlotProps<CascadeSelectPart>`                                                    | —           | Native attributes per inner part.                                                                    |

`className` and `style` go to the root. `ref` and native attributes reach the button that opens the options. `classNames` takes a class for each inner part, and `slotProps` its attributes.

## Design notes

Provenance is in `docs/references.md`.

- A value whose options are not loaded is shown as it is.
- With `name`, the form gets one entry for each step, in order.
- The search looks at the options that are loaded.

## CSS contract

```
.uir-cascade-select                 data-disabled, data-floating-label, data-full-width, data-invalid, data-multiple, data-open, data-size, data-status, data-tone, data-variant
.uir-cascade-select__label
.uir-cascade-select__required
.uir-cascade-select__control
.uir-cascade-select__validity
.uir-cascade-select__trigger
.uir-cascade-select__adornment
.uir-cascade-select__value          data-empty
.uir-cascade-select__chip
.uir-cascade-select__chip-label
.uir-cascade-select__chip-remove
.uir-cascade-select__more
.uir-cascade-select__clear
.uir-cascade-select__chevron
.uir-cascade-select__helper
.uir-cascade-select__search-row
.uir-cascade-select__search
.uir-cascade-select__panel
.uir-cascade-select__note
.uir-cascade-select__footer
.uir-cascade-select__option         data-active, data-disabled, data-path, data-selected
.uir-cascade-select__option-icon
.uir-cascade-select__option-label
.uir-cascade-select__option-mark    data-turns
.uir-cascade-select__columns        data-searching
.uir-cascade-select__column
.uir-cascade-select__level
.uir-cascade-select__popup
```

Variables (read, never declared): `--uir-cascade-select-active`, `--uir-cascade-select-border`, `--uir-cascade-select-border-hover`, `--uir-cascade-select-column`, `--uir-cascade-select-fill`, `--uir-cascade-select-max-height`, `--uir-cascade-select-radius`, `--uir-cascade-select-ring`, `--uir-cascade-select-selected`.

With `floatingLabel`, the outline and the focus ring are drawn by `FloatingNotch` (`src/internal`), which cuts a gap for
the label, so nothing has to be painted behind it. The same variables colour them. The control then carries
`data-floating-notch`, `data-notch-raised` and `data-notch-inert`, and `data-notch-plain` with `variant="soft"`.

## Keyboard

- `ArrowDown`, `ArrowUp`, `Enter` and `Space` open it.
- `ArrowDown` and `ArrowUp` move in a column, and letters go to an option. The right arrow opens the next column, and the left one goes back. In a language from the right it is the other way round.
- `Enter` or `Space` opens a step, and chooses at the end.
- `Escape` closes it. `Tab` goes on from the field.

## On phones and tablets

- The field, its small buttons and the rows of the list are larger on a touch screen, and its text is at least 16px.
- Under 600px two columns show at a time, and the others scroll sideways.
- The list opens at the side with more room and is never higher than that, so it does not cover the field or go under
  the keyboard.

## Accessibility

- The field is a button that says its label and the way that is chosen.
- The columns are one `tree`: each option has its level, and says whether it is open.
- Loading and failing are read out.
- Inside a `FormField` it takes the label, the error and the required mark from it.
