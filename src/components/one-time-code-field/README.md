# OneTimeCodeField

A field for a short code, with a box for each letter.

```tsx
<OneTimeCodeField
  label="Code"
  helperText="We sent it to the phone ending in 42."
  groups={[3, 3]}
  onComplete={(code) => verify(code)}
/>
```

## Usage

- `onComplete` gets the code once it is whole. `submitOnComplete` sends the form it is in.
- `allowed` is digits by default. `"letters-and-digits"` with `uppercase` suits an invitation, and a function decides for itself.
- A code can be pasted with its spaces and dashes. What is not allowed is left out.
- `mask` hides what is typed, for a PIN.
- Give `length` for anything other than six.

## Props

| Prop               | Type                                                                | Default     | Notes                                                                                                                                                                            |
| ------------------ | ------------------------------------------------------------------- | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `length`           | `number`                                                            | `6`         | How many letters or digits the code has.                                                                                                                                         |
| `value`            | `string`                                                            | —           | What has been typed, when controlled.                                                                                                                                            |
| `defaultValue`     | `string`                                                            | —           | What it starts with, when uncontrolled.                                                                                                                                          |
| `onValueChange`    | `((value: string) => void)`                                         | —           | Called with what has been typed so far.                                                                                                                                          |
| `onComplete`       | `((value: string) => void)`                                         | —           | Called with the code when the last box is filled.                                                                                                                                |
| `submitOnComplete` | `boolean`                                                           | `false`     | Sends the form around it when the last box is filled.                                                                                                                            |
| `allowed`          | `"digits" \| "letters-and-digits" \| ((letter: string) => boolean)` | `"digits"`  | What can be typed: digits, or letters and digits. Everything else is left out, so a code can be pasted with its spaces and dashes. Give a function to keep the letters you want. |
| `uppercase`        | `boolean`                                                           | `false`     | Turns letters into capitals.                                                                                                                                                     |
| `mask`             | `boolean \| string`                                                 | `false`     | Shows a dot, or a sign of your own, in place of each letter.                                                                                                                     |
| `groups`           | `readonly number[]`                                                 | —           | How the boxes are grouped: `[3, 3]` puts a gap after the third.                                                                                                                  |
| `separator`        | `ReactNode`                                                         | —           | What stands between the groups. A short line by default.                                                                                                                         |
| `placeholder`      | `string`                                                            | —           | Shown in the boxes that are still empty.                                                                                                                                         |
| `label`            | `ReactNode`                                                         | —           | Text above the boxes.                                                                                                                                                            |
| `helperText`       | `ReactNode`                                                         | —           | Text under the boxes: where the code was sent, or what is wrong.                                                                                                                 |
| `invalid`          | `boolean`                                                           | `false`     | The code is not accepted. The boxes shake once. Say why in `helperText`.                                                                                                         |
| `status`           | `FieldStatus`                                                       | —           | Something to say about the code that is not an error. `invalid` goes before it.                                                                                                  |
| `variant`          | `OneTimeCodeFieldVariant`                                           | `"outline"` | What the boxes look like.                                                                                                                                                        |
| `tone`             | `Tone`                                                              | `"primary"` | Colour, by meaning.                                                                                                                                                              |
| `size`             | `Size`                                                              | `"md"`      | Size of the component.                                                                                                                                                           |
| `fullWidth`        | `boolean`                                                           | `false`     | Spreads the boxes over the width there is.                                                                                                                                       |
| `messages`         | `Messages`                                                          | —           | Replaces the built-in strings, for translation.                                                                                                                                  |
| `slotProps`        | `PartSlotProps<OneTimeCodeFieldPart>`                               | —           | Native attributes per inner part.                                                                                                                                                |

`className` and `style` go to the root. `ref` and native attributes reach the input. `classNames` takes a class for each inner part, and `slotProps` its attributes.

## Design notes

Provenance is in `docs/references.md`.

- There is one real input, stretched over the boxes. A phone can fill in the code from a message, and a paste goes in whole.
- The code reads from left to right in every language.

## CSS contract

```
.uir-one-time-code-field__box           data-active, data-box, data-filled
.uir-one-time-code-field__caret
.uir-one-time-code-field__placeholder
.uir-one-time-code-field__letter
.uir-one-time-code-field__separator
.uir-one-time-code-field__dash
.uir-one-time-code-field                data-complete, data-disabled, data-full-width, data-invalid, data-size, data-status, data-tone, data-variant
.uir-one-time-code-field__label
.uir-one-time-code-field__required
.uir-one-time-code-field__control
.uir-one-time-code-field__boxes
.uir-one-time-code-field__input
.uir-one-time-code-field__helper
```

Variables (read, never declared): `--uir-one-time-code-field-border`, `--uir-one-time-code-field-fill`, `--uir-one-time-code-field-gap`, `--uir-one-time-code-field-radius`, `--uir-one-time-code-field-ring`, `--uir-one-time-code-field-size`.

## Keyboard

- The keys of any text field: the arrows, `Home`, `End`, `Backspace`, and selecting with `Shift`.

## Accessibility

- A screen reader hears one field with a name, and not six.
- Inside a `FormField` it takes the label, the error and the required mark from it.
- Phones show the keyboard for digits when only digits are allowed.
