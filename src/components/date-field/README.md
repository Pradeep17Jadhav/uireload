# DateField

A date input you can type into, with a calendar popup. Values in and out are ISO strings
(`YYYY-MM-DD`); the display defaults to `DD/MM/YYYY` and is configurable. No date library.
`MonthPicker` is this component at month granularity.

```tsx
<DateField label="Payment date" value={date} onValueChange={setDate} max="2026-12-31" />
<DateField label="Due" format="YYYY-MM-DD" name="due" />
```

## Design notes

The text is the source of truth while typing: `onValueChange` fires with ISO as soon as the text
is a complete, valid, in-range date (a four-digit year is needed while typing), and with
`null` when the field is emptied. On blur the text is re-formatted, or, if it is not a date,
the field is marked invalid with a message saying which format to use. The popup is the
`Calendar` surface in a `Popover`. Provenance is recorded in `docs/references.md`.

Typing is lenient: any separator works (`7-3-2026`, `07.03.2026`), so do digits run together
(`07032026`), and a two-digit year is read as 20YY on blur.

## Props

| Prop                                          | Type                                       | Default        | Notes                                                                                                                                                                      |
| --------------------------------------------- | ------------------------------------------ | -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `value` / `defaultValue`                      | `string \| null`                           | `null`         | ISO. `""` is treated as empty.                                                                                                                                             |
| `onValueChange`                               | `(value: string \| null) => void`          | —              | ISO, or `null` when the field is emptied.                                                                                                                                  |
| `format`                                      | `string`                                   | `"DD/MM/YYYY"` | `DD D MM M MMM MMMM YYYY YY`.                                                                                                                                              |
| `granularity`                                 | `"day" \| "month"`                         | `"day"`        | Prefer `MonthPicker` for months.                                                                                                                                           |
| `min` / `max`                                 | `string`                                   | —              | ISO.                                                                                                                                                                       |
| `shouldDisableDate`                           | `(iso) => boolean`                         | —              |                                                                                                                                                                            |
| `locale` / `weekStartsOn`                     |                                            | browser        | As on `Calendar`.                                                                                                                                                          |
| `openTo`                                      | `"day" \| "month" \| "year"`               | first view     |                                                                                                                                                                            |
| `closeOnSelect`                               | `boolean`                                  | `true`         |                                                                                                                                                                            |
| `label`, `helperText`                         | `ReactNode`                                | —              |                                                                                                                                                                            |
| `floatingLabel`                               | `boolean`                                  | `false`        | The label rests in the box and moves up onto the edge, as in an outlined `Textbox`.                                                                                        |
| `invalidDateText`                             | `ReactNode`                                | localised      | Replaces the helper while the text is not a date.                                                                                                                          |
| `onInvalidChange`                             | `(invalid: boolean, text: string) => void` | —              | Called when the typed text turns out not to be a date that can be chosen, and when that is over. A form that saves should wait meanwhile, as `onValueChange` says nothing. |
| `invalid`, `required`, `disabled`, `readOnly` | `boolean`                                  | `false`        | Read from an enclosing `FormField` when unset.                                                                                                                             |
| `status`                                      | `"warning" \| "success" \| "info"`         | —              | Something to say about the value that is not an error. Put the reason in `helperText`. `invalid` goes before it.                                                           |
| `size`                                        | `"sm" \| "md" \| "lg"`                     | `"md"`         |                                                                                                                                                                            |
| `fullWidth`                                   | `boolean`                                  | `false`        |                                                                                                                                                                            |
| `name`                                        | `string`                                   | —              | Submits the ISO value through a hidden input.                                                                                                                              |
| `classNames` / `slotProps`                    | per part                                   | —              | root, label, control, input, button, helper, popup, calendar.                                                                                                              |
| `messages`                                    | `Messages`                                 | —              | Replaces the built-in strings, for translation. `UIReloadConfigProvider` sets them for the whole app.                                                                      |
| `marks`                                       | `readonly CalendarMark[]`                  | —              | Days that mean something, such as holidays, with a dot or a colour in the calendar.                                                                                        |
| `renderDay`                                   | `((date: string) => ReactNode)`            | —              | Draws something short under the number of a day, such as its price. The day is `YYYY-MM-DD`.                                                                               |
| `presets`                                     | `readonly DateFieldPreset[]`               | —              | Quick choices under the calendar, such as "Today", "Tomorrow" or "In a week".                                                                                              |
| `showWeekNumbers`                             | `boolean`                                  | `false`        | Writes the number of each week before its days.                                                                                                                            |
| `clearable`                                   | `boolean`                                  | `false`        | Adds a button that empties the field while it has a date.                                                                                                                  |

Other input attributes go to the text `<input>`.

## Keyboard

| Key               | Action                  |
| ----------------- | ----------------------- |
| `Alt`+`ArrowDown` | Opens the calendar.     |
| `Enter`           | Commits the typed text. |
| `Escape`          | Closes the calendar.    |

Inside the calendar, see `Calendar`. Picking returns focus to the input.

## CSS contract

```
.uir-date-field            data-size, data-granularity, data-open, data-invalid, data-status,
                           data-disabled, data-full-width,
                           data-floating-label
.uir-date-field__label
.uir-date-field__control   the box; focus ring via :focus-within
.uir-date-field__input
.uir-date-field__button    opens the calendar
.uir-date-field__helper
.uir-date-field__popover   the Popover surface, holding .uir-calendar
.uir-date-field__required
.uir-date-field__presets
```

Tokens (read, never declared): `--uir-date-field-border`, `--uir-date-field-border-hover`,
`--uir-date-field-ring`, `--uir-date-field-fill`, `--uir-date-field-radius`.

With `floatingLabel`, the outline and the focus ring are drawn by `FloatingNotch` (`src/internal`), which cuts a gap for
the label, so nothing has to be painted behind it. The same variables colour them. The control then carries
`data-floating-notch`, `data-notch-raised` and `data-notch-inert`.

## On phones and tablets

- The field and its small buttons are larger on a touch screen, and its text is at least 16px.
- The calendar is as high as it needs, and scrolls only when the screen is lower.

## Accessibility

- A `status` has an icon and a word as well as a colour: "Warning: Looks unusual". With no `helperText` the word is shown.
- A real text input with a `<label for>`, so typing works with any assistive technology.
- The button has `aria-haspopup="dialog"` and `aria-expanded`, and a localised name.
- The format message is announced politely when the text is rejected.

## Styling parts

Pass `classNames` to add a class to any part. It is added next to the stable class, never instead
of it, so the library's own rules still apply and yours win by coming later or being more specific.

| `classNames` key | Stable class                |
| ---------------- | --------------------------- |
| `root`           | `.uir-date-field`           |
| `label`          | `.uir-date-field__label`    |
| `control`        | `.uir-date-field__control`  |
| `input`          | `.uir-date-field__input`    |
| `button`         | `.uir-date-field__button`   |
| `helper`         | `.uir-date-field__helper`   |
| `popup`          | `.uir-date-field__popup`    |
| `calendar`       | `.uir-date-field__calendar` |

State is exposed as `data-*` attributes on these elements (see above), so style states with
selectors such as `.my-class[data-disabled]` rather than extra props.
