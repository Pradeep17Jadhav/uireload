# DateRangeField

A start and an end date, typed or picked from a calendar.

```tsx
<DateRangeField
  label="Period"
  value={period}
  onValueChange={setPeriod}
  presets={[{ label: "First quarter", range: { start: "2026-01-01", end: "2026-03-31" } }]}
/>
```

## Usage

- The value is `{ start, end }` in ISO dates, or `null`. It is reported only when both dates are there and allowed, so you never get half a range.
- `presets` are ranges by name. Give a function for one that depends on today, such as "Last 7 days".
- `requireApply` holds the choice until the Apply button is pressed. Use it when each change loads something.
- `minDays` and `maxDays` limit the length, counting both ends. `min`, `max` and `shouldDisableDate` limit the dates. A range over a disabled date is refused unless `allowDisabledInside` is set.
- `format` is made of `D`, `DD`, `M`, `MM`, `MMM`, `MMMM`, `YY` and `YYYY`, as in `DateField`.
- `startName` and `endName` submit ISO dates with a form.
- For one date, use `DateField`. For a calendar that is always there, use `Calendar`.
- `onPresetChange` says which preset was chosen. Save its `id`, and pass it as `defaultPreset` next time: a saved "Last 7 days" is then the last 7 days of that day.
- `marks` gives days a dot, a colour or a ring, with a legend under the calendar.
- For a hotel or a rental, set `rangeUnit="nights"`: the length counts nights, and people can leave on a day that somebody else arrives.
- `renderDay` puts a price under each day, `showLength` writes "3 nights", and `footer` gets the dates while they are chosen, for a total.

## Props

| Prop                  | Type                                                     | Default        | Notes                                                                                                                                                                                         |
| --------------------- | -------------------------------------------------------- | -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `value`               | `DateRange \| null`                                      | —              | The range, when controlled. `null` for none.                                                                                                                                                  |
| `defaultValue`        | `DateRange \| null`                                      | —              | The range to start with, when uncontrolled.                                                                                                                                                   |
| `onValueChange`       | `((value: DateRange \| null) => void)`                   | —              | Called with a complete, valid range, or `null` when it is cleared. Never with half a range.                                                                                                   |
| `onInvalidChange`     | `(invalid: boolean, text: DateRangeText) => void`        | —              | Called when the dates in the field cannot be used, and again when that is over. `text` has the `start` and `end` as they are written.                                                         |
| `format`              | `string`                                                 | `"DD/MM/YYYY"` | How dates are written, from `YYYY`, `MM`, `MMM`, `DD` and the like.                                                                                                                           |
| `min`                 | `string`                                                 | —              | Earliest date allowed, as `YYYY-MM-DD`.                                                                                                                                                       |
| `max`                 | `string`                                                 | —              | Latest date allowed, as `YYYY-MM-DD`.                                                                                                                                                         |
| `rangeUnit`           | `"days" \| "nights"`                                     | `"days"`       | What the length counts. With `nights` the last day is not used, so it may be a day that `shouldDisableDate` turns off, as at a hotel.                                                         |
| `minDays`             | `number`                                                 | —              | Fewest days in the range, counting both ends.                                                                                                                                                 |
| `maxDays`             | `number`                                                 | —              | Most days in the range, counting both ends.                                                                                                                                                   |
| `showLength`          | `boolean`                                                | `false`        | Writes the length under the calendar while choosing, such as "3 nights".                                                                                                                      |
| `shouldDisableDate`   | `((date: string) => boolean)`                            | —              | Turns single dates off, given as `YYYY-MM-DD`. A range cannot include one either.                                                                                                             |
| `allowDisabledInside` | `boolean`                                                | `false`        | Lets a range run over dates that `shouldDisableDate` turns off, as long as its ends do not.                                                                                                   |
| `presets`             | `readonly DateRangePreset[]`                             | —              | Named ranges beside the calendar, such as "Last 7 days".                                                                                                                                      |
| `months`              | `1 \| 2`                                                 | `2`            | Months shown side by side. A narrow screen always shows one.                                                                                                                                  |
| `showWeekNumbers`     | `boolean`                                                | `false`        | Writes the number of each week before its days.                                                                                                                                               |
| `footer`              | `ReactNode \| ((range: DateRange \| null) => ReactNode)` | —              | Content under the calendar, such as the total for the dates that are being chosen.                                                                                                            |
| `requireApply`        | `boolean`                                                | `false`        | Holds the choice until an Apply button is pressed, for a page that reloads on every change.                                                                                                   |
| `closeOnSelect`       | `boolean`                                                | `true`         | Closes the calendar once both dates are chosen.                                                                                                                                               |
| `clearable`           | `boolean`                                                | `true`         | Shows a clear button while there is a range.                                                                                                                                                  |
| `locale`              | `string`                                                 | —              | Locale for month and day names. The browser's by default.                                                                                                                                     |
| `weekStartsOn`        | `number`                                                 | —              | First day of the week, from 0 for Sunday. The locale's by default.                                                                                                                            |
| `label`               | `ReactNode`                                              | —              | Visible label for the pair.                                                                                                                                                                   |
| `floatingLabel`       | `boolean`                                                | `false`        | The label rests in the box and moves up onto the edge, as in an outlined `Textbox`.                                                                                                           |
| `startLabel`          | `string`                                                 | `"Start date"` | Accessible name of the first date.                                                                                                                                                            |
| `endLabel`            | `string`                                                 | `"End date"`   | Accessible name of the second date.                                                                                                                                                           |
| `startPlaceholder`    | `string`                                                 | —              | Placeholder of the first date. The format by default.                                                                                                                                         |
| `endPlaceholder`      | `string`                                                 | —              | Placeholder of the second date. The format by default.                                                                                                                                        |
| `separator`           | `ReactNode`                                              | —              | What stands between the dates. A dash by default.                                                                                                                                             |
| `helperText`          | `ReactNode`                                              | —              | Help or error text under the field.                                                                                                                                                           |
| `invalid`             | `boolean`                                                | `false`        | Marks the field as having a problem.                                                                                                                                                          |
| `status`              | `"warning" \| "success" \| "info"`                       | —              | Something to say about the value that is not an error. Put the reason in `helperText`. `invalid` goes before it.                                                                              |
| `required`            | `boolean`                                                | `false`        | Marks the field as required.                                                                                                                                                                  |
| `disabled`            | `boolean`                                                | `false`        | Turns the field off.                                                                                                                                                                          |
| `readOnly`            | `boolean`                                                | `false`        | Shows the range without letting it change.                                                                                                                                                    |
| `form`                | `string`                                                 | —              | Id of the form to send the value with, when the field is not inside it.                                                                                                                       |
| `startName`           | `string`                                                 | —              | Submits the first date under this name, as `YYYY-MM-DD`.                                                                                                                                      |
| `endName`             | `string`                                                 | —              | Submits the second date under this name, as `YYYY-MM-DD`.                                                                                                                                     |
| `size`                | `Size`                                                   | `"md"`         | Size of the field.                                                                                                                                                                            |
| `fullWidth`           | `boolean`                                                | `false`        | Fills the width of the container.                                                                                                                                                             |
| `messages`            | `Messages`                                               | —              | Replaces the built-in strings, by key.                                                                                                                                                        |
| `slotProps`           | `PartSlotProps<DateRangeFieldPart>`                      | —              | Extra props per inner part.                                                                                                                                                                   |
| `marks`               | `readonly CalendarMark[]`                                | —              | Days that mean something, such as holidays, with a dot or a colour in the calendar.                                                                                                           |
| `renderDay`           | `(date: string) => ReactNode`                            | —              | Draws something short under the number of a day, such as its price. The day is `YYYY-MM-DD`.                                                                                                  |
| `defaultPreset`       | `string`                                                 | —              | The preset to start with, by its `id`, in place of `defaultValue`. Its range is worked out then, so a saved "Last 7 days" is the last 7 days whenever the page is opened.                     |
| `onPresetChange`      | `((preset: string \| null) => void)`                     | —              | Called when a preset is chosen, with its `id`, and with `null` when the dates are changed by hand or cleared. Save it to open the page with the same preset. It comes before `onValueChange`. |
| `presetName`          | `string`                                                 | —              | Submits the `id` of the chosen preset under this name.                                                                                                                                        |
| `showPreset`          | `boolean`                                                | `false`        | Writes the name of the chosen preset in the field, before the dates.                                                                                                                          |

`className`, `style` and native attributes reach the root. `ref` is the start input. `classNames` takes a class for each inner part, and `slotProps` its attributes.

## Design notes

Provenance is in `docs/references.md`.

- Picking the later date first is fine: the two are put in order.
- Two months show side by side, and one where the screen is narrow.
- The calendar is the one of `Calendar` and `DateField`, and takes its variables, `--uir-calendar-range` and `--uir-calendar-on-range` among them.

## CSS contract

```
.uir-date-range-field             data-size, data-open, data-invalid, data-status, data-disabled, data-floating-label, data-full-width
.uir-date-range-field__input      data-active
.uir-date-range-field__label
.uir-date-range-field__required
.uir-date-range-field__control
.uir-date-range-field__separator
.uir-date-range-field__actions
.uir-date-range-field__button
.uir-date-range-field__helper
.uir-date-range-field__popover
.uir-date-range-field__panel
.uir-date-range-field__presets
.uir-date-range-field__preset     data-selected
.uir-date-range-field__main
.uir-date-range-field__footer
.uir-date-range-field__chosen
.uir-date-range-field__summary
```

Variables (read, never declared): `--uir-date-range-field-border`, `--uir-date-range-field-border-hover`, `--uir-date-range-field-fill`, `--uir-date-range-field-presets-width`, `--uir-date-range-field-radius`, `--uir-date-range-field-ring`.

With `floatingLabel`, the outline and the focus ring are drawn by `FloatingNotch` (`src/internal`), which cuts a gap for
the label, so nothing has to be painted behind it. The same variables colour them. The control then carries
`data-floating-notch`, `data-notch-raised` and `data-notch-inert`.

## Keyboard

- `Alt+ArrowDown` in either date opens the calendar, and so does the button.
- `Tab` goes from the first date to the second. `Enter` takes what was typed.
- In the calendar the arrow keys move by day and week, `PageUp` and `PageDown` by month, and `Enter` chooses the start and then the end.
- `Escape` closes the calendar and throws away half a choice.

## On phones and tablets

- The field and its small buttons are larger on a touch screen, and its text is at least 16px.
- The second date goes under the first where both do not fit on one line.
- The calendar shows one month, and the ranges to choose from are above it.

## Accessibility

- A `status` has an icon and a word as well as a colour: "Warning: Looks unusual". With no `helperText` the word is shown.
- The two inputs are a `group` named by the label. Each has a name of its own, "Start date" and "End date".
- After the start is picked, a screen reader hears that the end is next.
- Days in the range say so, and the two ends are marked as selected.
- A date that cannot be read, or a range that is not allowed, is explained in words under the field.
- Inside a `FormField` it takes the label, the error and the required mark from it.

## Gaps

- Dates only, no times.
