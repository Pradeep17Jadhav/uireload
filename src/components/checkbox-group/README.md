# CheckboxGroup

A question with several answers, each with a box of its own, and one value for them all.

```tsx
<CheckboxGroup
  label="Send me news about"
  options={[
    { value: "releases", label: "Releases", description: "About once a month" },
    { value: "events", label: "Events" },
  ]}
  value={topics}
  onValueChange={setTopics}
/>
```

## Usage

- `onValueChange` gets every checked value, in the order of `options`.
- `selectAll` adds a box for all of them. Give it a text to name it.
- `maxSelected` turns the other boxes off once that many are checked. Say the number in `helperText`.
- `variant` is `plain`, `card` for answers that need explaining, or `chip` for short ones above a list.
- For one answer use `RadioGroup`, for a long list `MultiCombobox`.

## Props

| Prop            | Type                               | Default      | Notes                                                                              |
| --------------- | ---------------------------------- | ------------ | ---------------------------------------------------------------------------------- |
| `options`       | `readonly CheckboxGroupOption[]`   | —            | Everything that can be checked.                                                    |
| `value`         | `readonly string[]`                | —            | The values that are checked, when controlled.                                      |
| `defaultValue`  | `readonly string[]`                | —            | The values that start checked, when uncontrolled.                                  |
| `onValueChange` | `((value: string[]) => void)`      | —            | Called with every checked value, in the order of `options`.                        |
| `label`         | `ReactNode`                        | —            | The question above the boxes.                                                      |
| `helperText`    | `ReactNode`                        | —            | Text under the boxes: a hint, or what is wrong.                                    |
| `invalid`       | `boolean`                          | `false`      | The choice is not accepted. Say why in `helperText`.                               |
| `status`        | `FieldStatus`                      | —            | Something to say about the choice that is not an error. `invalid` goes before it.  |
| `required`      | `boolean`                          | `false`      | At least one has to be checked before the form can be sent.                        |
| `disabled`      | `boolean`                          | `false`      | Turns off every option.                                                            |
| `maxSelected`   | `number`                           | —            | The most that can be checked. The rest turn off when it is reached.                |
| `selectAll`     | `boolean \| string`                | `false`      | Puts a box above the others that checks and clears them all. Give text to name it. |
| `variant`       | `CheckboxGroupVariant`             | `"plain"`    | What each option looks like.                                                       |
| `orientation`   | `"vertical" \| "horizontal"`       | `"vertical"` | Which way the options run. Chips always run along the line.                        |
| `columns`       | `number`                           | —            | Puts the options in this many columns, or fewer where there is no room.            |
| `tone`          | `Tone`                             | `"primary"`  | Colour, by meaning.                                                                |
| `size`          | `Size`                             | `"md"`       | Size of the component.                                                             |
| `name`          | `string`                           | —            | Name of each value in the form.                                                    |
| `messages`      | `Messages`                         | —            | Replaces the built-in strings, for translation.                                    |
| `slotProps`     | `PartSlotProps<CheckboxGroupPart>` | —            | Native attributes per inner part.                                                  |

`className`, `style`, `ref` and native attributes reach the `fieldset`. `classNames` takes a class for each inner part, and `slotProps` its attributes.

## Design notes

Provenance is in `docs/references.md`.

- Values that are in no option are kept, because the options may still be on their way.
- With `required` the browser asks for one answer, not for each box.

## CSS contract

```
.uir-checkbox-group               data-disabled, data-invalid, data-orientation, data-size, data-status, data-tone, data-uir-option, data-variant
.uir-checkbox-group__label
.uir-checkbox-group__required
.uir-checkbox-group__select-all
.uir-checkbox-group__options      data-columns
.uir-checkbox-group__option       data-checked, data-disabled
.uir-checkbox-group__tick
.uir-checkbox-group__icon
.uir-checkbox-group__checkbox
.uir-checkbox-group__helper
```

Variables (read, never declared): `--uir-checkbox-group-card-border`, `--uir-checkbox-group-card-checked`, `--uir-checkbox-group-card-fill`, `--uir-checkbox-group-card-radius`, `--uir-checkbox-group-chip-border`, `--uir-checkbox-group-chip-checked`, `--uir-checkbox-group-chip-fill`, `--uir-checkbox-group-chip-radius`, `--uir-checkbox-group-column-min`, `--uir-checkbox-group-gap`.

## Keyboard

- `Tab` goes to the next box, and `Space` checks it.
- Each box is a stop of its own, unlike the options of a `RadioGroup`.

## Accessibility

- It is a `fieldset`, named by its label and described by its helper text.
- The box for all of them is `mixed` while only some are checked.
- Inside a `FormField` it takes the label, the error and the required mark from it.
