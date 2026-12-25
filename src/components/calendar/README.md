# Calendar

An inline calendar for picking a day, or a month grid for picking a month. Values are ISO
strings (`YYYY-MM-DD`, or `YYYY-MM` at month granularity), so no time zone is ever involved.
Built on `Intl`; there is no date library. `DateField` and `MonthPicker` use the same surface
in their popups.

```tsx
<Calendar value={due} onValueChange={setDue} min="2026-01-01" locale="en-GB" />
<Calendar granularity="month" value={month} onValueChange={setMonth} />
```

## Design notes

The day view is the WAI-ARIA APG date picker grid: a `role="grid"` table named by the month
heading, weekday column headers with the full name in `abbr`, and one roving tab stop.
Provenance is recorded in `docs/references.md`.

`selectionMode` chooses one day, several days (`dates`) or a period (`range`). `marks` gives days a dot, a
colour or a ring. The colour is never the only sign: the legend names each mark, and the name of a day ends
with its marks, such as "Tuesday, 10 March 2026, Rent".

`layout="board"` fills the page with a tall box for each day. `renderDay` draws something under its number, such as
a total, and `renderWeek` adds a column after the days. What is in a day describes its button, so it is read after the
date. Keep it to text and small figures: a button cannot hold another control.

## Props

| Prop                     | Type                                 | Default     | Notes                                                                                                                                              |
| ------------------------ | ------------------------------------ | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `value` / `defaultValue` | `string \| null`                     | `null`      | ISO day, or `YYYY-MM` at month granularity.                                                                                                        |
| `onValueChange`          | `(value: string) => void`            | —           | Same form as `value`.                                                                                                                              |
| `onChange`               | `(value: string) => void`            | —           | Deprecated: the old name of `onValueChange`, with the same value. Both are called.                                                                 |
| `granularity`            | `"day" \| "month"`                   | `"day"`     | `month` stops at the month grid.                                                                                                                   |
| `min` / `max`            | `string`                             | —           | ISO. A `YYYY-MM` `max` includes that whole month.                                                                                                  |
| `shouldDisableDate`      | `(iso: string) => boolean`           | —           | Disables single days.                                                                                                                              |
| `locale`                 | `string`                             | browser     | Month and weekday names.                                                                                                                           |
| `weekStartsOn`           | `number` (0 = Sunday)                | locale's    | From `Intl.Locale` week info, else Monday.                                                                                                         |
| `openTo`                 | `"day" \| "month" \| "year"`         | first view  |                                                                                                                                                    |
| `showOutsideDays`        | `boolean`                            | `true`      | Neighbouring months' days in the first and last week.                                                                                              |
| `autoFocus`              | `boolean`                            | `false`     | Focuses the current cell on mount.                                                                                                                 |
| `messages`               | `Messages`                           | —           | Replaces the built-in strings, for translation. `UIReloadConfigProvider` sets them for the whole app.                                              |
| `selectionMode`          | `"single" \| "multiple" \| "range"`  | `"single"`  | How much can be chosen. `single` uses `value`, `multiple` uses `dates`, and `range` uses `range`.                                                  |
| `dates`                  | `readonly string[]`                  | —           | The days chosen with `multiple`, when controlled, each `YYYY-MM-DD`.                                                                               |
| `defaultDates`           | `readonly string[]`                  | —           | The days chosen at first with `multiple`, when they are not controlled.                                                                            |
| `onDatesChange`          | `((dates: string[]) => void)`        | —           | Called with all days chosen with `multiple`, earliest first.                                                                                       |
| `maxDates`               | `number`                             | —           | Most days with `multiple`. The others cannot be chosen once there are as many.                                                                     |
| `range`                  | `CalendarRange \| null`              | —           | The period chosen with `range`, when controlled.                                                                                                   |
| `defaultRange`           | `CalendarRange \| null`              | —           | The period chosen at first with `range`, when it is not controlled.                                                                                |
| `onRangeChange`          | `((range: CalendarRange) => void)`   | —           | Called with a period once both of its ends are chosen.                                                                                             |
| `rangeUnit`              | `"days" \| "nights"`                 | `"days"`    | What the length of a `range` counts. With `nights` the last day is not used, so it may be a day that `shouldDisableDate` turns off, as at a hotel. |
| `minDays`                | `number`                             | —           | Shortest `range`, in days or, with `rangeUnit`, in nights.                                                                                         |
| `maxDays`                | `number`                             | —           | Longest `range`, in days or, with `rangeUnit`, in nights.                                                                                          |
| `allowDisabledInside`    | `boolean`                            | `true`      | Lets a `range` go over days that `shouldDisableDate` turns off.                                                                                    |
| `marks`                  | `readonly CalendarMark[]`            | —           | Days that mean something, such as holidays, with a dot or a colour. A date with `strength` from 0 to 1 has a paler or stronger `fill`.             |
| `showLegend`             | `boolean`                            | `true`      | Writes what the marks mean under the days.                                                                                                         |
| `layout`                 | `"compact" \| "board"`               | `"compact"` | `board` fills the width there is, with a tall box for each day.                                                                                    |
| `size`                   | `Size`                               | `"md"`      | Size of the days with `compact`.                                                                                                                   |
| `renderDay`              | `(date: string) => ReactNode`        | —           | Draws something under the number of a day.                                                                                                         |
| `renderWeek`             | `(week: CalendarRange) => ReactNode` | —           | Adds a column after the days for something about each week.                                                                                        |
| `weekLabel`              | `string`                             | `"Week"`    | The heading of that column.                                                                                                                        |
| `showWeekNumbers`        | `boolean`                            | `false`     | Writes the number of each week before its days.                                                                                                    |
| `showToday`              | `boolean`                            | `false`     | Adds a button that goes back to the month of today.                                                                                                |
| `onMonthChange`          | `(month: string) => void`            | —           | Called when another month comes into view, with its first day.                                                                                     |
| `months`                 | `number`                             | `1`         | Months side by side.                                                                                                                               |

Other `div` attributes go to the root.

## Keyboard

| Key                   | Day view                          | Month and year views |
| --------------------- | --------------------------------- | -------------------- |
| Arrows                | ±1 day, ±1 week (mirrored in RTL) | ±1, ±1 row of three  |
| `Home` / `End`        | Start / end of the week           | First / last cell    |
| `PageUp` / `PageDown` | ±1 month (`Shift`: ±1 year)       | —                    |
| `Enter` / `Space`     | Pick                              | Pick                 |

The heading button switches to the year view; picking a year shows its months, and picking a
month shows its days (or, at month granularity, picks it).

## CSS contract

```
.uir-calendar                  data-view (day | month | year), data-mode (date | month), data-layout (compact | board), data-months in DateRangeField, data-size, data-week-numbers, data-roomy
.uir-calendar__header
.uir-calendar__title           the heading button; .uir-calendar__caret has data-open in the year view
.uir-calendar__nav-button      previous / next
.uir-calendar__grid            role="grid"
.uir-calendar__weekday         column headers
.uir-calendar__months          two months side by side, each with a .uir-calendar__caption
.uir-calendar__day             data-cursor, data-selected, data-today, data-outside, data-disabled
.uir-calendar__cells           the month or year grid
.uir-calendar__cell            same attributes as a day
.uir-calendar__footer
.uir-calendar__chevron
.uir-calendar__marks
.uir-calendar__mark
.uir-calendar__legend
.uir-calendar__legend-item
.uir-calendar__swatch
.uir-calendar__content         what renderDay draws
.uir-calendar__week            what renderWeek draws
```

Tokens (read, never declared): `--uir-calendar-cell-size`, `--uir-calendar-selected`,
`--uir-calendar-on-selected`, `--uir-calendar-today`, `--uir-calendar-radius`,
`--uir-calendar-board-height`, `--uir-calendar-board-gap`, `--uir-calendar-board-fill`. In `DateRangeField` the days between the two ends
have `data-in-range`, `data-range-start` and `data-range-end` on their cells, painted with
`--uir-calendar-range` and `--uir-calendar-on-range`.

## On phones and tablets

- Days, arrows and the title are larger on a touch screen.
- The days share the width there is, so a narrow place gets smaller days and not a cut calendar.
- Under 600px, several months are under one another.
- Text of more than three letters under a day, such as a long price, is cut off on screens under about 340px.

## Accessibility

- Each day's name is the full localised date ("Saturday, 7 March 2026"); today has
  `aria-current="date"`; the selected day's cell has `aria-selected`.
- Disabled days stay focusable with `aria-disabled`, so arrowing never jumps over them
  silently, and are struck through as well as dimmed.
- Navigation labels come from `base-messages.ts` (`date.*`).
