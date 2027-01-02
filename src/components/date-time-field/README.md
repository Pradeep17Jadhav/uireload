# DateTimeField

A day and a time in one field, with a calendar and a clock in its popup.

```tsx
<DateTimeField label="Publish on" value={moment} onValueChange={setMoment} min="2026-01-01" />
```

## Usage

- The value is `"YYYY-MM-DDTHH:mm"`, with seconds when `seconds` is set. `null` is empty.
- It has no time zone. Add one where you save it.
- `format` is how the date is written, as in `DateField`. The time follows it, on the clock of `hour12` or `locale`.
- `min` and `max` take a moment, or a date alone for the whole of that day.
- `defaultTime` is the time a day gets when it is picked while the field is empty.
- `shouldDisableDate` turns off single days, such as weekends.
- For a day, use `DateField`. For a time, use `TimeField`. For a start and an end, use `DateRangeField`.
- `marks` gives days a dot, a colour or a ring, with a legend under the calendar.

## Props

| Prop                | Type                                       | Default        | Notes                                                                                                                                                                               |
| ------------------- | ------------------------------------------ | -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `value`             | `string \| null`                           | —              | The date and time as `"YYYY-MM-DDTHH:mm"`, with `:ss` when `seconds` is set. `null` is empty.                                                                                       |
| `defaultValue`      | `string \| null`                           | `null`         | What to start with, when the field keeps its own value.                                                                                                                             |
| `onValueChange`     | `((value: string \| null) => void)`        | —              | Called with the new value, or `null` when the field is cleared. Not called for unfinished text.                                                                                     |
| `format`            | `string`                                   | `"DD/MM/YYYY"` | How the date is shown and typed: `YYYY`, `MM`, `DD`, `MMM` and so on.                                                                                                               |
| `hour12`            | `boolean`                                  | —              | Shows a 12-hour clock with AM and PM. Follows `locale`, and is off without one.                                                                                                     |
| `seconds`           | `boolean`                                  | `false`        | Adds seconds to the field and its value.                                                                                                                                            |
| `minuteStep`        | `number`                                   | `5`            | Minutes between two choices in the picker. Any minute can be typed.                                                                                                                 |
| `min`               | `string`                                   | —              | The earliest moment allowed: `"2026-03-01T09:00"`, or a date alone for the start of that day.                                                                                       |
| `max`               | `string`                                   | —              | The latest moment allowed: `"2026-03-31T18:00"`, or a date alone for the end of that day.                                                                                           |
| `defaultTime`       | `string`                                   | `"09:00"`      | The time given to a day that is picked while the field is empty.                                                                                                                    |
| `shouldDisableDate` | `((date: string) => boolean)`              | —              | Turns single days off. It gets the date as `"YYYY-MM-DD"`.                                                                                                                          |
| `presets`           | `readonly DateTimeFieldPreset[]`           | —              | Quick choices under the calendar, such as "Tomorrow morning": a `label` and a `value`, or a function that works it out.                                                             |
| `renderDay`         | `(date: string) => ReactNode`              | —              | Draws something short under the number of a day, such as its price. The day is `YYYY-MM-DD`.                                                                                        |
| `showWeekNumbers`   | `boolean`                                  | `false`        | Writes the number of each week before its days.                                                                                                                                     |
| `locale`            | `string`                                   | —              | Language of the calendar, of AM and PM, and of the clock when `hour12` is not set.                                                                                                  |
| `weekStartsOn`      | `number`                                   | —              | First day of the week, where 0 is Sunday. Follows `locale` when left out.                                                                                                           |
| `label`             | `ReactNode`                                | —              | The field's label.                                                                                                                                                                  |
| `floatingLabel`     | `boolean`                                  | `false`        | The label rests in the box and moves up onto the edge, as in an outlined `Textbox`.                                                                                                 |
| `helperText`        | `ReactNode`                                | —              | Help under the field.                                                                                                                                                               |
| `invalidText`       | `ReactNode`                                | —              | Shown when the text is not a date and time, or not an allowed one.                                                                                                                  |
| `onInvalidChange`   | `(invalid: boolean, text: string) => void` | —              | Called when the typed text turns out not to be a date and time that can be chosen, and when that is over. A form that saves should wait meanwhile, as `onValueChange` says nothing. |
| `invalid`           | `boolean`                                  | `false`        | Marks the field as wrong.                                                                                                                                                           |
| `status`            | `"warning" \| "success" \| "info"`         | —              | Something to say about the value that is not an error. Put the reason in `helperText`. `invalid` goes before it.                                                                    |
| `size`              | `Size`                                     | `"md"`         | Height and text size.                                                                                                                                                               |
| `fullWidth`         | `boolean`                                  | `false`        | Fills the width.                                                                                                                                                                    |
| `clearable`         | `boolean`                                  | `false`        | Adds a button that empties the field while it has a moment.                                                                                                                         |
| `name`              | `string`                                   | —              | Name in a form. The value sent is the `"YYYY-MM-DDTHH:mm"` one.                                                                                                                     |
| `messages`          | `Messages`                                 | —              | Replaces the built-in strings, for translation.                                                                                                                                     |
| `slotProps`         | `PartSlotProps<DateTimeFieldPart>`         | —              | Native attributes per inner part.                                                                                                                                                   |
| `marks`             | `readonly CalendarMark[]`                  | —              | Days that mean something, such as holidays, with a dot or a colour in the calendar.                                                                                                 |

`className` and `style` go to the root. `ref` and native attributes reach the input. `classNames` takes a class for each inner part, and `slotProps` its attributes.

## Design notes

Provenance is in `docs/references.md`.

- The popup stays open after a day is picked, so that the time can be set.
- The calendar is the one of `Calendar`, and takes its variables.

## CSS contract

```
.uir-date-time-field            data-size, data-open, data-invalid, data-status, data-disabled, data-full-width,
                                data-floating-label
.uir-date-time-field__picker
.uir-date-time-field__time
.uir-date-time-field__footer
.uir-date-time-field__label
.uir-date-time-field__required
.uir-date-time-field__control
.uir-date-time-field__input
.uir-date-time-field__button
.uir-date-time-field__helper
.uir-date-time-field__popup
.uir-date-time-field__presets
.uir-date-time-field__preset
```

Variables (read, never declared): `--uir-date-time-field-border`, `--uir-date-time-field-border-hover`, `--uir-date-time-field-fill`, `--uir-date-time-field-radius`, `--uir-date-time-field-ring`.

With `floatingLabel`, the outline and the focus ring are drawn by `FloatingNotch` (`src/internal`), which cuts a gap for
the label, so nothing has to be painted behind it. The same variables colour them. The control then carries
`data-floating-notch`, `data-notch-raised` and `data-notch-inert`.

## Keyboard

- `Alt+ArrowDown` opens the popup, and so does the button.
- In the calendar the arrow keys move by day and week, and `PageUp` and `PageDown` by month. `Enter` picks the day.
- `Tab` goes from the calendar to the columns of the time, which work as in `TimeField`.
- `Escape` closes the popup.

## On phones and tablets

- The field and its small buttons are larger on a touch screen, and its text is at least 16px.
- The calendar and the times are as high as they need, and scroll only when the screen is lower.

## Accessibility

- A `status` has an icon and a word as well as a colour: "Warning: Looks unusual". With no `helperText` the word is shown.
- The popup is a dialog with a name. The calendar is a `grid`, and each column of the time a `listbox`.
- Text that cannot be read, or a moment that is not allowed, is explained in words under the field.
- Inside a `FormField` it takes the label, the error and the required mark from it.

## Gaps

- No time zones, and no list of zones to choose from.
