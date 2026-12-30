# TimeField

A time that can be typed or picked, on a 12 or 24-hour clock.

```tsx
<TimeField label="Starts at" value={start} onValueChange={setStart} min="08:00" max="18:00" />
```

## Usage

- The value is `"HH:mm"`, or `"HH:mm:ss"` with `seconds`, always on a 24-hour clock. `null` is empty.
- It is reported while typing, as soon as the text is a whole time that is allowed.
- Short forms are understood: "9", "930", "9:30 pm".
- `hour12` shows AM and PM. Without it the clock follows `locale`, and is a 24-hour one without either.
- `minuteStep` is for the picker. Any minute can be typed.
- `openTo` is where the picker starts while the field is empty.
- For a day and a time, use `DateTimeField`. For a length of time, use `NumberField`.

## Props

| Prop                | Type                                       | Default | Notes                                                                                                                                                                      |
| ------------------- | ------------------------------------------ | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `value`             | `string \| null`                           | —       | The time as `"HH:mm"`, or `"HH:mm:ss"` with `seconds`, always on a 24-hour clock. `null` is empty.                                                                         |
| `defaultValue`      | `string \| null`                           | `null`  | The time to start with, when the field keeps its own value.                                                                                                                |
| `onValueChange`     | `((value: string \| null) => void)`        | —       | Called with the new time, or `null` when the field is cleared. Not called for unfinished text.                                                                             |
| `hour12`            | `boolean`                                  | —       | Shows a 12-hour clock with AM and PM. Follows `locale`, and is off without one.                                                                                            |
| `seconds`           | `boolean`                                  | `false` | Adds seconds to the field and its value.                                                                                                                                   |
| `minuteStep`        | `number`                                   | `5`     | Minutes between two choices in the picker. Any minute can be typed.                                                                                                        |
| `min`               | `string`                                   | —       | The earliest time allowed.                                                                                                                                                 |
| `max`               | `string`                                   | —       | The latest time allowed.                                                                                                                                                   |
| `shouldDisableTime` | `((time: string) => boolean)`              | —       | Times that cannot be chosen, such as those already booked. Gets each time as `"HH:mm"`.                                                                                    |
| `openTo`            | `string`                                   | —       | Where the picker starts while the field is empty, such as `"09:00"`.                                                                                                       |
| `locale`            | `string`                                   | —       | Language of AM and PM, and of the clock when `hour12` is not set: `"en-US"`.                                                                                               |
| `label`             | `ReactNode`                                | —       | The field's label.                                                                                                                                                         |
| `floatingLabel`     | `boolean`                                  | `false` | The label rests in the box and moves up onto the edge, as in an outlined `Textbox`.                                                                                        |
| `helperText`        | `ReactNode`                                | —       | Help under the field.                                                                                                                                                      |
| `invalidTimeText`   | `ReactNode`                                | —       | Shown when the text is not a time, or not an allowed one.                                                                                                                  |
| `onInvalidChange`   | `(invalid: boolean, text: string) => void` | —       | Called when the typed text turns out not to be a time that can be chosen, and when that is over. A form that saves should wait meanwhile, as `onValueChange` says nothing. |
| `invalid`           | `boolean`                                  | `false` | Marks the field as wrong.                                                                                                                                                  |
| `status`            | `"warning" \| "success" \| "info"`         | —       | Something to say about the value that is not an error. Put the reason in `helperText`. `invalid` goes before it.                                                           |
| `size`              | `Size`                                     | `"md"`  | Height and text size.                                                                                                                                                      |
| `fullWidth`         | `boolean`                                  | `false` | Fills the width.                                                                                                                                                           |
| `clearable`         | `boolean`                                  | `false` | Adds a button that empties the field while it has a time.                                                                                                                  |
| `name`              | `string`                                   | —       | Name in a form. The value sent is the `"HH:mm"` one.                                                                                                                       |
| `messages`          | `Messages`                                 | —       | Replaces the built-in strings, for translation.                                                                                                                            |
| `slotProps`         | `PartSlotProps<TimeFieldPart>`             | —       | Native attributes per inner part.                                                                                                                                          |

`className` and `style` go to the root. `ref` and native attributes reach the input. `classNames` takes a class for each inner part, and `slotProps` its attributes.

## Design notes

Provenance is in `docs/references.md`.

- Times outside `min` and `max` are greyed out in the picker. Choosing an hour moves the minutes to the nearest allowed time.
- With `name`, a hidden input carries the 24-hour value, whatever the field shows.

## CSS contract

```
.uir-time-field            data-size, data-open, data-invalid, data-status, data-disabled, data-full-width,
                           data-floating-label
.uir-time-field__time
.uir-time-field__label
.uir-time-field__required
.uir-time-field__control
.uir-time-field__input
.uir-time-field__button
.uir-time-field__helper
.uir-time-field__popup
```

Variables (read, never declared): `--uir-time-field-border`, `--uir-time-field-border-hover`, `--uir-time-field-fill`, `--uir-time-field-radius`, `--uir-time-field-ring`.

With `floatingLabel`, the outline and the focus ring are drawn by `FloatingNotch` (`src/internal`), which cuts a gap for
the label, so nothing has to be painted behind it. The same variables colour them. The control then carries
`data-floating-notch`, `data-notch-raised` and `data-notch-inert`.

## Keyboard

- `Alt+ArrowDown` opens the picker, and so does the button.
- `Enter` in the field takes what was typed, and submits the form.
- In the picker, `ArrowUp` and `ArrowDown` choose, `ArrowLeft` and `ArrowRight` change column, and `Home` and `End` go to the ends.
- `Enter` in the picker keeps the time and goes back to the field. `Escape` closes it.

## On phones and tablets

- The field and its small buttons are larger on a touch screen, and its text is at least 16px.

## Accessibility

- A `status` has an icon and a word as well as a colour: "Warning: Looks unusual". With no `helperText` the word is shown.
- Each column of the picker is a `listbox` with one tab stop, named "Hours", "Minutes" and so on.
- The whole time is read out when it changes in the picker.
- A time that cannot be read, or is not allowed, is explained in words under the field.
- Inside a `FormField` it takes the label, the error and the required mark from it.

## Gaps

- No times past midnight in one range. `min` has to be before `max`.
