# BarChart

Bars that compare amounts, upright or lying down, side by side or stacked.

```tsx
<BarChart
  label="Profit by month"
  labels={["Jan", "Feb", "Mar", "Apr"]}
  series={[
    { label: "Profit", values: [420, -130, 260, 510], tone: "success", negativeTone: "danger" },
  ]}
/>
```

## Usage

- Several series stand side by side, or on top of each other with `stacked`.
- `orientation="horizontal"` leaves room for long names.
- `tone` and `negativeTone` of a series colour its values above and below 0.
- A histogram is a `gap` close to 0, with the ranges as `labels`. Count the values in each range first.
- `type: "line"` draws a series as a line over the bars. With `axis: "right"` it has a scale of its own, set with `rightAxis`. Readers compare the two all the same, so use it only where they belong together.
- `references` are dashed lines at a value, and `renderDetail` adds to the tooltip.
- For a ranking with names and links, use `BarList`.
- `dataTable` adds the numbers as a table, which everybody sees with `"visible"` and only screen readers and search engines get with `"hidden"`. `--uir-chart-table-height` makes a long one scroll.

## Props

| Prop                   | Type                                                                     | Default                         | Notes                                                                                                                                    |
| ---------------------- | ------------------------------------------------------------------------ | ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `labels`               | `readonly (string \| number \| Date)[]`                                  | —                               | Required. What each bar belongs to, in order: names, numbers or dates.                                                                   |
| `series`               | `readonly BarChartSeries[]`                                              | —                               | Required. The bars. Two or more series stand side by side, or on top of each other with `stacked`.                                       |
| `orientation`          | `"vertical" \| "horizontal"`                                             | `"vertical"`                    | Which way the bars go. `horizontal` leaves room for long names, and draws no lines and no right axis.                                    |
| `stacked`              | `boolean`                                                                | `false`                         | Puts the series on top of each other, so that a bar is their total.                                                                      |
| `gap`                  | `number`                                                                 | `0.3`                           | The share of each place that is left empty, from 0 to 1. Close to 0 for a histogram.                                                     |
| `maxBarSize`           | `number`                                                                 | `40`                            | The widest that a bar gets, in pixels.                                                                                                   |
| `min`                  | `number`                                                                 | —                               | The value at the start of the scale. Chosen to fit the values by default.                                                                |
| `max`                  | `number`                                                                 | —                               | The value at the end of the scale. Chosen to fit the values by default.                                                                  |
| `formatValue`          | `((value: number, place: ChartNumberPlace) => string)`                   | —                               | Writes a value: `(value) => "€" + value`. `place` is `axis` where it has to be short.                                                    |
| `formatLabel`          | `((label: string \| number \| Date, place: ChartNumberPlace) => string)` | —                               | Writes one of the `labels`.                                                                                                              |
| `timeZone`             | `string`                                                                 | —                               | Time zone for writing dates, such as `Asia/Kolkata`. The browser's by default.                                                           |
| `valueTitle`           | `string`                                                                 | —                               | What the values are: "Revenue". Written beside their axis.                                                                               |
| `labelTitle`           | `string`                                                                 | —                               | What the labels are: "Month". Written beside their axis.                                                                                 |
| `rightAxis`            | `ChartRightAxis`                                                         | —                               | The scale on the right, for series with `axis="right"`.                                                                                  |
| `references`           | `readonly ChartReference[]`                                              | —                               | Dashed lines at a value, such as a target.                                                                                               |
| `showGrid`             | `boolean`                                                                | `true`                          | Lines across the chart at the values of the axis.                                                                                        |
| `renderDetail`         | `((index: number) => ReactNode)`                                         | —                               | More about one label, under its values in the tooltip.                                                                                   |
| `label`                | `string`                                                                 | —                               | Required. What it shows: "Revenue by month". The accessible name. It is not drawn.                                                       |
| `height`               | `number \| string`                                                       | `280`                           | Height of the drawing with its axes, without the legend. A number is pixels.                                                             |
| `animate`              | `boolean`                                                                | `true`                          | Draws itself in when it appears.                                                                                                         |
| `empty`                | `ReactNode`                                                              | —                               | Shown instead of the drawing when there are no values.                                                                                   |
| `dataTable`            | `"hidden" \| "visible" \| false`                                         | —                               | The numbers as a table, in the HTML. `"hidden"` is for screen readers and search engines only, and `"visible"` shows it under the chart. |
| `locale`               | `string`                                                                 | —                               | Locale for writing numbers and dates. The browser's by default.                                                                          |
| `messages`             | `Messages`                                                               | —                               | Replaces the built-in strings, for translation.                                                                                          |
| `legend`               | `"top" \| "bottom" \| "none"`                                            | `"top"` with two or more series | Where the names of the series are. Each one there hides and shows its series.                                                            |
| `hiddenSeries`         | `readonly string[]`                                                      | —                               | The series that are hidden, by `id` or `label`.                                                                                          |
| `defaultHiddenSeries`  | `readonly string[]`                                                      | —                               | The series that are hidden at first.                                                                                                     |
| `onHiddenSeriesChange` | `((hidden: string[]) => void)`                                           | —                               | Called with the hidden series when somebody hides or shows one.                                                                          |

`className`, `style`, `ref` and native attributes reach the root. `classNames` takes a class for each inner part.

## Design notes

Provenance is in `docs/references.md`.

- The scale always has 0 on it, because the length of a bar is what is compared.
- Bars are round at the end of their value and square where they stand.
- It draws itself once when it appears, except for people who asked for less motion.

## CSS contract

The `.uir-chart` classes are shared by all charts, and their styles are in `line-chart.css`.

```
.uir-bar-chart                  data-animate, data-orientation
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
.uir-chart__band
.uir-chart__bars
.uir-chart__bar               data-end, data-tone
.uir-chart__tooltip           data-side
.uir-chart__tooltip-title
.uir-chart__tooltip-row
.uir-chart__tooltip-label
.uir-chart__tooltip-value
.uir-chart__tooltip-detail
.uir-chart__empty
.uir-chart__table
```

Variables: `--uir-chart-1` to `--uir-chart-8`, `--uir-chart-band`, `--uir-chart-crosshair`, `--uir-chart-duration`, `--uir-chart-grid`, `--uir-chart-label-color`, `--uir-chart-label-width`, `--uir-chart-line-width`, `--uir-chart-reference`, `--uir-chart-ring`, `--uir-chart-table-height`, `--uir-chart-zero`, `--uir-chart-bar-radius`, `--uir-chart-dot-size`. The numbered ones are in every theme, and the others are read and never declared.

## Keyboard

- `ArrowLeft` and `ArrowRight` go from label to label, or `ArrowUp` and `ArrowDown` with `orientation="horizontal"`. `Home` and `End` go to the first and the last, and `Escape` hides the values.
- Each name in the legend is a button that hides or shows its series.

## Accessibility

- The chart is one stop for `Tab`. It is a group named after `label` with a summary of the values, and each value that the arrow keys reach is read out.
- With `negativeTone`, the colour is not the only sign of a loss: its bar goes the other way from 0.
- `dataTable="hidden"` puts every number in the HTML as a table, for a screen reader to go through and for a search engine to find. `"visible"` shows it under the chart.
