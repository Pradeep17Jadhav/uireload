# NumberField

A field for a number, with buttons to step it.

```tsx
<NumberField
  label="Budget"
  value={budget}
  onValueChange={setBudget}
  min={0}
  step={500}
  format={{ style: "currency", currency: "INR", maximumFractionDigits: 0 }}
/>
```

## Usage

- The value is a number, or `null` when the field is empty. It is reported while typing, as soon as the text is a number in range.
- `format` takes the options of `Intl.NumberFormat`: money, percentages, units. The field shows a plain number while it is in use and the formatted one after. With percent, 0.15 is typed and shown as 15.
- `clamp` brings a number into `min` and `max` on leaving the field. With `clamp={false}` it stays as typed, and the field turns invalid and says why.
- `snapToStep` allows only multiples of `step`, counted from `min`.
- `controls` puts the buttons one above the other at the end, on both sides, or leaves them out.
- `changeOnWheel` steps with the mouse wheel while the field has the focus. It is off by default because people scroll past fields.
- For a phone number, a card number or a code, use `Textbox`: those are digits and not amounts.

## Props

| Prop             | Type                                | Default     | Notes                                                                                                                                                    |
| ---------------- | ----------------------------------- | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `value`          | `number \| null`                    | —           | The number, when controlled. `null` when the field is empty.                                                                                             |
| `defaultValue`   | `number \| null`                    | —           | The number to start with, when uncontrolled.                                                                                                             |
| `onValueChange`  | `((value: number \| null) => void)` | —           | Called with the number when it changes, or `null` when the field is emptied.                                                                             |
| `min`            | `number`                            | —           | Lowest number allowed.                                                                                                                                   |
| `max`            | `number`                            | —           | Highest number allowed.                                                                                                                                  |
| `step`           | `number`                            | `1`         | How much a button or an arrow key adds or takes away.                                                                                                    |
| `largeStep`      | `number`                            | —           | How much Page Up, Page Down and Shift with an arrow key change it. Ten steps by default.                                                                 |
| `snapToStep`     | `boolean`                           | `false`     | Rounds a typed number to the nearest `step`, counted from `min`.                                                                                         |
| `precision`      | `number`                            | —           | Most decimal places kept. Taken from `format` or `step` when left out.                                                                                   |
| `format`         | `Intl.NumberFormatOptions`          | —           | How the number is written when the field is not being edited, such as `{ style: "currency", currency: "INR" }` or `{ style: "unit", unit: "kilogram" }`. |
| `locale`         | `string`                            | —           | Locale for the separators and the format. The browser's by default.                                                                                      |
| `clamp`          | `boolean`                           | `true`      | Keeps the number within `min` and `max` when the field loses focus. With `false`, a number out of range stays and is marked invalid.                     |
| `controls`       | `"stacked" \| "split" \| "none"`    | `"stacked"` | Where the buttons go: `stacked` at the end, `split` on both sides, or `none`.                                                                            |
| `changeOnWheel`  | `boolean`                           | `false`     | Lets the mouse wheel change the number while the field has focus.                                                                                        |
| `selectOnFocus`  | `boolean`                           | `false`     | Selects the text when the field gets focus, so that typing replaces it.                                                                                  |
| `align`          | `"start" \| "center" \| "end"`      | `"start"`   | Where the number sits in the field.                                                                                                                      |
| `label`          | `ReactNode`                         | —           | Visible label.                                                                                                                                           |
| `floatingLabel`  | `boolean`                           | `false`     | The label rests in the box and moves up onto the edge, as in an outlined `Textbox`.                                                                      |
| `helperText`     | `ReactNode`                         | —           | Help or error text under the field.                                                                                                                      |
| `invalid`        | `boolean`                           | `false`     | Marks the field as having a problem.                                                                                                                     |
| `status`         | `"warning" \| "success" \| "info"`  | —           | Something to say about the value that is not an error. Put the reason in `helperText`. `invalid` goes before it.                                         |
| `startAdornment` | `ReactNode`                         | —           | Decorative content before the number, such as an icon.                                                                                                   |
| `endAdornment`   | `ReactNode`                         | —           | Decorative content after the number, such as a unit.                                                                                                     |
| `tone`           | `Tone`                              | `"primary"` | Colour of the focus ring.                                                                                                                                |
| `size`           | `Size`                              | `"md"`      | Size of the field.                                                                                                                                       |
| `fullWidth`      | `boolean`                           | `false`     | Fills the width of the container.                                                                                                                        |
| `name`           | `string`                            | —           | Submits the plain number under this name, without separators or units.                                                                                   |
| `messages`       | `Messages`                          | —           | Replaces the built-in strings, by key.                                                                                                                   |
| `slotProps`      | `PartSlotProps<NumberFieldPart>`    | —           | Extra props per inner part.                                                                                                                              |

`className` and `style` go to the root. `ref` and native attributes reach the input. `classNames` takes a class for each inner part, and `slotProps` its attributes.

## Design notes

Provenance is in `docs/references.md`.

- Steps are worked out in whole units of the smallest decimal, so that 0.1 three times is 0.3.
- It is a text input and not `type="number"`, which cannot show a format, and which drops text it cannot read without saying so.
- With `name`, a hidden input carries the plain number, so a form never submits "₹1,500".

## CSS contract

```
.uir-number-field             data-size, data-tone, data-align, data-controls, data-invalid, data-status, data-disabled, data-readonly, data-floating-label, data-full-width
.uir-number-field__button     data-action
.uir-number-field__label
.uir-number-field__required
.uir-number-field__control
.uir-number-field__adornment
.uir-number-field__input
.uir-number-field__stack
.uir-number-field__helper
```

Variables (read, never declared): `--uir-number-field-border`, `--uir-number-field-border-hover`, `--uir-number-field-button-fill`, `--uir-number-field-button-hover`, `--uir-number-field-button-size`, `--uir-number-field-fill`, `--uir-number-field-radius`, `--uir-number-field-ring`.

With `floatingLabel`, the outline and the focus ring are drawn by `FloatingNotch` (`src/internal`), which cuts a gap for
the label, so nothing has to be painted behind it. The same variables colour them. The control then carries
`data-floating-notch`, `data-notch-raised` and `data-notch-inert`.

## Keyboard

- `ArrowUp` and `ArrowDown` change the value by `step`.
- `PageUp`, `PageDown` and `Shift` with an arrow key change it by `largeStep`, ten steps by default.
- `Home` and `End` go to `min` and `max`, when they are set.
- `Enter` tidies what was typed, and submits the form.

## Accessibility

- A `status` has an icon and a word as well as a colour: "Warning: Looks unusual". With no `helperText` the word is shown.
- The input is a `spinbutton` with the value, the limits, and the formatted text as `aria-valuetext`.
- The buttons are out of the tab order, because the arrow keys do the same. They have names, for touch and voice control.
- Inside a `FormField` it takes the label, the error and the required mark from it.

## Gaps

- Numbers are JavaScript numbers. Past 15 digits, use a string and a `Textbox`.
