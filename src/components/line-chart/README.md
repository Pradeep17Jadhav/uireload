# LineChart

Lines, or filled areas, that show how values change.

```tsx
<LineChart
  label="Visitors"
  labels={["Mon", "Tue", "Wed", "Thu", "Fri"]}
  series={[
    { label: "This week", values: [320, 410, 380, 460, 520] },
    { label: "Last week", values: [300, 340, 360, 350, 400], dashed: true },
  ]}
/>
```

## Usage

- `labels` are names, numbers or dates, and each series has a value for each of them. Numbers and dates are placed by what they are, so a gap of a week is wider than one of a day.
- `null` in `values` leaves a gap.
- `type="area"` fills the space under a line, and `stacked` adds the areas up. A series can have a `type` of its own.
- Lines start near their lowest value, and areas at 0. `min` and `max` set the scale.
- `formatValue` and `formatLabel` get `"axis"` as their second argument where the text has to be short. Dates are written in `timeZone`.
- `references` are dashed lines at a value, such as a target.
- `rightAxis` gives series with `axis: "right"` a scale of their own. Where the two lines cross then means nothing, so two charts under each other are often the better choice.
- The colours are taken in turn, and stay with their series when another one is hidden. Use `tone` only for values that are good or bad.
- Keep `labels` and `series` the same objects between renders, such as with `useMemo`, when there are thousands of values.
- `dataTable` adds the numbers as a table, which everybody sees with `"visible"` and only screen readers and search engines get with `"hidden"`. `--uir-chart-table-height` makes a long one scroll.

## Props

| Prop                   | Type                                                                     | Default                         | Notes                                                                                                                                                                  |
| ---------------------- | ------------------------------------------------------------------------ | ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `labels`               | `readonly (string \| number \| Date)[]`                                  | —                               | Required. What each value belongs to, in order: names, numbers or dates. Numbers and dates are placed by what they are, so a gap of a week is wider than one of a day. |
| `series`               | `readonly LineChartSeries[]`                                             | —                               | Required. The lines.                                                                                                                                                   |
| `type`                 | `"line" \| "area"`                                                       | `"line"`                        | What the lines are drawn as.                                                                                                                                           |
| `curve`                | `"smooth" \| "straight" \| "step"`                                       | `"smooth"`                      | How the points are joined.                                                                                                                                             |
| `stacked`              | `boolean`                                                                | `false`                         | Adds the areas up, so that the top one is the total. Only for `type="area"`.                                                                                           |
| `dots`                 | `"none" \| "last" \| "all"`                                              | `"none"`                        | Dots on the lines: on the last value, on all, or none.                                                                                                                 |
| `min`                  | `number`                                                                 | —                               | The value at the start of the scale. Chosen to fit the values by default.                                                                                              |
| `max`                  | `number`                                                                 | —                               | The value at the end of the scale. Chosen to fit the values by default.                                                                                                |
| `formatValue`          | `((value: number, place: ChartNumberPlace) => string)`                   | —                               | Writes a value: `(value) => "€" + value`. `place` is `axis` where it has to be short.                                                                                  |
| `formatLabel`          | `((label: string \| number \| Date, place: ChartNumberPlace) => string)` | —                               | Writes one of the `labels`.                                                                                                                                            |
| `timeZone`             | `string`                                                                 | —                               | Time zone for writing dates, such as `Asia/Kolkata`. The browser's by default.                                                                                         |
| `valueTitle`           | `string`                                                                 | —                               | What the values are: "Revenue". Written beside their axis.                                                                                                             |
| `labelTitle`           | `string`                                                                 | —                               | What the labels are: "Month". Written beside their axis.                                                                                                               |
| `rightAxis`            | `ChartRightAxis`                                                         | —                               | The scale on the right, for series with `axis="right"`.                                                                                                                |
| `references`           | `readonly ChartReference[]`                                              | —                               | Dashed lines at a value, such as a target.                                                                                                                             |
| `showGrid`             | `boolean`                                                                | `true`                          | Lines across the chart at the values of the axis.                                                                                                                      |
| `renderDetail`         | `((index: number) => ReactNode)`                                         | —                               | More about one label, under its values in the tooltip.                                                                                                                 |
| `label`                | `string`                                                                 | —                               | Required. What it shows: "Revenue by month". The accessible name. It is not drawn.                                                                                     |
| `height`               | `number \| string`                                                       | `280`                           | Height of the drawing with its axes, without the legend. A number is pixels.                                                                                           |
| `animate`              | `boolean`                                                                | `true`                          | Draws itself in when it appears.                                                                                                                                       |
| `empty`                | `ReactNode`                                                              | —                               | Shown instead of the drawing when there are no values.                                                                                                                 |
| `dataTable`            | `"hidden" \| "visible" \| false`                                         | —                               | The numbers as a table, in the HTML. `"hidden"` is for screen readers and search engines only, and `"visible"` shows it under the chart.                               |
| `locale`               | `string`                                                                 | —                               | Locale for writing numbers and dates. The browser's by default.                                                                                                        |
| `messages`             | `Messages`                                                               | —                               | Replaces the built-in strings, for translation.                                                                                                                        |
| `legend`               | `"top" \| "bottom" \| "none"`                                            | `"top"` with two or more series | Where the names of the series are. Each one there hides and shows its series.                                                                                          |
| `hiddenSeries`         | `readonly string[]`                                                      | —                               | The series that are hidden, by `id` or `label`.                                                                                                                        |
| `defaultHiddenSeries`  | `readonly string[]`                                                      | —                               | The series that are hidden at first.                                                                                                                                   |
| `onHiddenSeriesChange` | `((hidden: string[]) => void)`                                           | —                               | Called with the hidden series when somebody hides or shows one.                                                                                                        |

`className`, `style`, `ref` and native attributes reach the root. `classNames` takes a class for each inner part.

## Design notes

Provenance is in `docs/references.md`.

- Time runs from left to right in every language, as in other charts.
- The smooth curve never goes above or below the values it joins.
- A line with more values than can be seen is drawn from the first, lowest, highest and last value in each narrow strip, so no peak is lost.
- It draws itself once when it appears, except for people who asked for less motion.

## CSS contract

The `.uir-chart` classes are shared by all charts, and their styles are in `line-chart.css`.

```
.uir-line-chart                 data-animate
.uir-chart__legend
.uir-chart__legend-item
.uir-chart__mark              data-shape, data-slot, data-tone
.uir-chart__body
.uir-chart__title             data-side
.uir-chart__axis              data-side, data-wrap
.uir-chart__tick              data-edge
.uir-chart__plot
.uir-chart__svg
.uir-chart__grid              data-zero
.uir-chart__lines
.uir-chart__line              data-dashed
.uir-chart__dot               data-active
.uir-chart__reference         data-tone
.uir-chart__reference-label   data-horizontal, data-low
.uir-chart__crosshair
.uir-chart__area              data-stacked
.uir-chart__tooltip           data-side
.uir-chart__tooltip-title
.uir-chart__tooltip-row
.uir-chart__tooltip-label
.uir-chart__tooltip-value
.uir-chart__tooltip-detail
.uir-chart__empty
.uir-chart__table
```

Variables: `--uir-chart-1` to `--uir-chart-8`, `--uir-chart-band`, `--uir-chart-crosshair`, `--uir-chart-duration`, `--uir-chart-grid`, `--uir-chart-label-color`, `--uir-chart-label-width`, `--uir-chart-line-width`, `--uir-chart-reference`, `--uir-chart-ring`, `--uir-chart-table-height`, `--uir-chart-zero`, `--uir-chart-area-opacity`, `--uir-chart-dot-size`, `--uir-chart-stacked-opacity`. The numbered ones are in every theme, and the others are read and never declared.

## Keyboard

- `ArrowLeft` and `ArrowRight` go from label to label, `Home` and `End` to the first and the last, and `Escape` hides the values.
- Each name in the legend is a button that hides or shows its series.

## Accessibility

- The chart is one stop for `Tab`. It is a group named after `label` with a summary of the values, and each value that the arrow keys reach is read out.
- In the high contrast scheme the lines differ in their dashes as well as in their colours.
- `dataTable="hidden"` puts every number in the HTML as a table, for a screen reader to go through and for a search engine to find. `"visible"` shows it under the chart.
