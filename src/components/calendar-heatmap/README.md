# CalendarHeatmap

A square for each day, stronger where there was more. It shows the rhythm of a year at a glance.

```tsx
<CalendarHeatmap
  label="Profit in 2026"
  days={[
    { date: "2026-03-02", value: 240 },
    { date: "2026-03-03", value: -80, label: "2 sales" },
  ]}
  scale="diverging"
  from="2026-01-01"
  to="2026-12-31"
/>
```

## Usage

- `days` needs only the days that have a value. The others are drawn empty.
- `from` and `to` set the period. Without them it is the year up to the last day in `days`.
- `scale="diverging"` has one colour above 0 and one below, for profit and loss.
- `max` sets the value of the strongest colour. Set it when two of them stand beside each other, so that a colour means the same in both.
- `onDayClick` makes the days clickable, such as to filter a list.
- For exact amounts in the days of one month, use a `Calendar` with `layout="board"` and `renderDay`.

## Props

| Prop              | Type                                                        | Default        | Notes                                                                                                                                   |
| ----------------- | ----------------------------------------------------------- | -------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `days`            | `readonly CalendarHeatmapDay[]`                             | —              | The days that have a value, in any order.                                                                                               |
| `label`           | `string`                                                    | —              | What the values are: "Profit in 2026". The accessible name.                                                                             |
| `from`            | `string`                                                    | —              | The first day, `YYYY-MM-DD`. A year before `to` by default.                                                                             |
| `to`              | `string`                                                    | —              | The last day, `YYYY-MM-DD`. The last of `days` by default.                                                                              |
| `scale`           | `"sequential" \| "diverging"`                               | `"sequential"` | `sequential` goes from little to much in one colour. `diverging` has a colour for more than 0 and one for less, as for profit and loss. |
| `max`             | `number`                                                    | —              | The value of the strongest colour. The largest one in `days` by default.                                                                |
| `levels`          | `2 \| 3 \| 4 \| 5`                                          | `4`            | How many strengths a colour has.                                                                                                        |
| `tone`            | `Tone`                                                      | —              | The colour, or that of values over 0 with `diverging`. `"primary"`, or `"success"`, by default.                                         |
| `negativeTone`    | `Tone`                                                      | `"danger"`     | The colour of values under 0.                                                                                                           |
| `weekStartsOn`    | `number`                                                    | —              | First day of the week, 0 for Sunday to 6 for Saturday. From the locale by default.                                                      |
| `showMonths`      | `boolean`                                                   | `true`         | Writes the months over the weeks.                                                                                                       |
| `splitMonths`     | `boolean`                                                   | `false`        | Leaves a gap between months, so that each one stands by itself.                                                                         |
| `showMonthTotals` | `boolean`                                                   | `false`        | Writes what the values of a month add up to under its name. Turns `splitMonths` on.                                                     |
| `showWeekdays`    | `boolean`                                                   | `true`         | Writes every other weekday beside the rows.                                                                                             |
| `showLegend`      | `boolean`                                                   | `true`         | Shows what the colours mean under it.                                                                                                   |
| `size`            | `"sm" \| "md" \| "lg"`                                      | `"md"`         | Size of the squares.                                                                                                                    |
| `formatValue`     | `((value: number) => string)`                               | —              | Writes a value: `(value) => "€" + value`.                                                                                               |
| `onDayClick`      | `((date: string, day: CalendarHeatmapDay \| null) => void)` | —              | Makes days clickable. Called with the day and its value, or `null` when it has none.                                                    |
| `locale`          | `string`                                                    | —              | Locale for dates and numbers. The browser's by default.                                                                                 |
| `messages`        | `Messages`                                                  | —              | Replaces the built-in strings, for translation.                                                                                         |

`className`, `style`, `ref` and native attributes reach the root. `classNames` takes a class for each inner part.

## Design notes

Provenance is in `docs/references.md`.

- It scrolls sideways when it is wider than its container.
- The strength of a colour comes from `--uir-calendar-heatmap-*` variables and the tones of the theme, so it fits every scheme.

## CSS contract

```
.uir-calendar-heatmap             data-levels, data-size
.uir-calendar-heatmap__scroller
.uir-calendar-heatmap__body       data-months, data-weekdays
.uir-calendar-heatmap__months
.uir-calendar-heatmap__month
.uir-calendar-heatmap__month-total
.uir-calendar-heatmap__weekdays
.uir-calendar-heatmap__weekday
.uir-calendar-heatmap__frame
.uir-calendar-heatmap__plot       data-clickable
.uir-calendar-heatmap__day        data-active, data-day, data-level, data-tone
.uir-calendar-heatmap__tooltip    data-above, data-side
.uir-calendar-heatmap__legend
.uir-calendar-heatmap__swatch     data-level, data-tone
```

Variables (read, never declared): `--uir-calendar-heatmap-cell`, `--uir-calendar-heatmap-empty`, `--uir-calendar-heatmap-gap`, `--uir-calendar-heatmap-radius`, `--uir-calendar-heatmap-zero`.

## Keyboard

- `Tab` reaches the days as one stop.
- The arrow keys go from day to day and from week to week, and are mirrored in right to left text. `Home` and `End` go to the first and the last day.
- `Enter` or `Space` chooses a day, with `onDayClick`. `Escape` hides its value.

## Accessibility

- It is a group whose name has a summary: how many days have a value, and the period.
- The day under the arrow keys is read out with its date, value and `label`.
- The colours have a legend. A value is also written beside its day, under the pointer or with the keys.
