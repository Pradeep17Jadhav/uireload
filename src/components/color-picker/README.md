# ColorPicker

Lets people choose a colour: on an area, from swatches, or by typing its hex code.

```tsx
<ColorPicker
  label="Brand color"
  value={color}
  onValueChange={setColor}
  swatches={["#4f46e5", "#0f766e", "#b91c1c"]}
/>
```

## Usage

- The value is hex text, `#rrggbb`. With `alpha` a see-through colour is `#rrggbbaa`. `null` is none.
- `onValueChange` reports a drag as it goes, and `onValueCommit` the colour it ends on.
- During a drag `onValueChange` is called at most once in every `changeDelay`, 100 milliseconds unless you change it. The picker itself follows the pointer at once. Raise it for a page that is slow to repaint, and set `0` to get every step.
- `swatches` are hex texts, or `{ value, label }` with a name that is read out.
- `swatchesOnly` offers those and nothing else. `inline` shows the panel in the page.
- `clearable` adds a button that goes back to none.
- Short and long hex are understood, with or without the `#`.
- When each choice also has a meaning, use `Select` or `RadioGroup`.

## Props

| Prop            | Type                                 | Default            | Notes                                                                                                             |
| --------------- | ------------------------------------ | ------------------ | ----------------------------------------------------------------------------------------------------------------- |
| `value`         | `string \| null`                     | —                  | The colour as `#rrggbb`, or `#rrggbbaa` with `alpha`, when you control it. `null` is none.                        |
| `defaultValue`  | `string \| null`                     | `null`             | The colour it starts with.                                                                                        |
| `onValueChange` | `((value: string \| null) => void)`  | —                  | Called with the new colour, also while a thumb is dragged: once in every `changeDelay`.                           |
| `onValueCommit` | `((value: string \| null) => void)`  | —                  | Called once a drag, a key press or typing has settled on a colour. The place to save it.                          |
| `changeDelay`   | `number`                             | `100`              | The least time between two calls of `onValueChange` during a drag, in milliseconds. `0` reports every step.       |
| `alpha`         | `boolean`                            | `false`            | Lets people choose how see-through the colour is.                                                                 |
| `swatches`      | `readonly (string \| ColorSwatch)[]` | —                  | Colours to choose from with one press.                                                                            |
| `swatchesOnly`  | `boolean`                            | `false`            | Shows only the swatches, for a fixed set of colours.                                                              |
| `inline`        | `boolean`                            | `false`            | Shows the panel in the page, without a field to open it.                                                          |
| `clearable`     | `boolean`                            | `false`            | Adds a button that empties the field.                                                                             |
| `label`         | `ReactNode`                          | —                  | The label above the field.                                                                                        |
| `helperText`    | `ReactNode`                          | —                  | Help or an error under the field.                                                                                 |
| `placeholder`   | `string`                             | `"Choose a color"` | Text of the field when there is no colour.                                                                        |
| `invalid`       | `boolean`                            | `false`            | Marks the field as wrong.                                                                                         |
| `status`        | `"warning" \| "success" \| "info"`   | —                  | Something to say about the colour that is not an error. Put the reason in `helperText`. `invalid` goes before it. |
| `required`      | `boolean`                            | `false`            | Marks the field as required.                                                                                      |
| `disabled`      | `boolean`                            | `false`            | Stops changes.                                                                                                    |
| `readOnly`      | `boolean`                            | `false`            | Shows the colour, and does not let it be changed. It is still sent with a form.                                   |
| `size`          | `Size`                               | `"md"`             | Size of the field.                                                                                                |
| `fullWidth`     | `boolean`                            | `false`            | Takes the width of what it is in.                                                                                 |
| `name`          | `string`                             | —                  | Name of the value in a form.                                                                                      |
| `form`          | `string`                             | —                  | Id of the form to send the value with, when the field is not inside it.                                           |
| `messages`      | `Messages`                           | —                  | Replaces the built-in strings, for translation.                                                                   |
| `slotProps`     | `PartSlotProps<ColorPickerPart>`     | —                  | Native attributes per inner part.                                                                                 |

`className`, `style`, `ref` and native attributes reach the root. `classNames` takes a class for each inner part, and `slotProps` its attributes.

## Design notes

Provenance is in `docs/references.md`.

- The area and the hue run the same way in every language, as they do in a picture.
- In browsers that can, a button picks a colour from the screen.

## CSS contract

```
.uir-color-picker              data-size, data-inline, data-alpha, data-invalid, data-status, data-disabled, data-readonly, data-full-width
.uir-color-picker__label
.uir-color-picker__required
.uir-color-picker__trigger
.uir-color-picker__preview     data-empty, data-large
.uir-color-picker__value       data-empty
.uir-color-picker__chevron
.uir-color-picker__helper
.uir-color-picker__popup
.uir-color-picker__bar
.uir-color-picker__panel
.uir-color-picker__area
.uir-color-picker__thumb
.uir-color-picker__row
.uir-color-picker__input
.uir-color-picker__eyedropper
.uir-color-picker__swatches
.uir-color-picker__swatch      data-light
.uir-color-picker__clear
```

Variables (read, never declared): `--uir-color-picker-area-height`, `--uir-color-picker-border`, `--uir-color-picker-border-hover`, `--uir-color-picker-fill`, `--uir-color-picker-radius`, `--uir-color-picker-ring`, `--uir-color-picker-swatch-radius`, `--uir-color-picker-swatch-size`, `--uir-color-picker-width`.

## Keyboard

- On the area, `ArrowLeft` and `ArrowRight` change the saturation, `ArrowUp` and `ArrowDown` the brightness. `Shift` makes the step ten times larger.
- `Home` and `End` go to no and full saturation, `PageUp` and `PageDown` to full and no brightness.
- The hue and the transparency are sliders of the browser.
- `Enter` in the text takes the code. `Escape` closes the panel.

## Accessibility

- The button reads its label and the hex code of the colour.
- The area is a `slider` that reads both of its values.
- A swatch is read by its `label`, or by its code. The chosen one has a tick as well as `aria-pressed`.
- Inside a `FormField` it takes the label, the error and `disabled` from it.

## Gaps

- Hex only. Convert other notations before you pass them.
