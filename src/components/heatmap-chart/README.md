# HeatmapChart

A grid of squares coloured by their values, to find the busy and the quiet places.

```tsx
<HeatmapChart
  label="Orders by weekday and time"
  rows={["Mon", "Tue", "Wed"]}
  columns={["Morning", "Noon", "Evening"]}
  values={[
    [12, 30, 18],
    [9, 34, 22],
    [14, 28, 41],
  ]}
/>
```

## Usage

- `values` has a list for each row, with a value for each column. `null` leaves the place empty.
- `scale="diverging"` has a second colour for the values below 0, such as losses. With `sequential` they look like 0.
- `max` is the value with the strongest colour. Set it to the same value to compare two charts.
- `showValues` writes the values in the squares. The colours are lighter then, so that the text can be read.
- Where the names of the columns do not all fit, some are left out.
- For a value per day, use `CalendarHeatmap`.
- `dataTable` adds the numbers as a table, which everybody sees with `"visible"` and only screen readers and search engines get with `"hidden"`. `--uir-chart-table-height` makes a long one scroll.

## Props

| Prop           | Type                                           | Default                                            | Notes                                                                                                                                              |
| -------------- | ---------------------------------------------- | -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `rows`         | `readonly string[]`                            | —                                                  | Required. The names from top to bottom, such as the days of the week.                                                                              |
| `columns`      | `readonly string[]`                            | —                                                  | Required. The names from left to right, such as the hours of the day.                                                                              |
| `values`       | `readonly (readonly (number \| null)[])[]`     | —                                                  | Required. A list of values for each row, with a value for each column. `null` leaves the place empty.                                              |
| `scale`        | `"sequential" \| "diverging"`                  | `"sequential"`                                     | How the values become colours. `sequential` goes from none to the largest. `diverging` has a second colour for the values below 0, such as losses. |
| `max`          | `number`                                       | —                                                  | The value with the strongest colour. The largest one by default.                                                                                   |
| `tone`         | `Tone`                                         | `"primary"`, or "success" with `scale="diverging"` | Colour of the values.                                                                                                                              |
| `negativeTone` | `Tone`                                         | `"danger"`                                         | Colour of the values below 0, with `scale="diverging"`.                                                                                            |
| `showValues`   | `boolean`                                      | `false`                                            | Writes the values in the squares. For few columns and short values.                                                                                |
| `showLegend`   | `boolean`                                      | `true`                                             | Shows what the colours stand for.                                                                                                                  |
| `formatValue`  | `((value: number) => string)`                  | —                                                  | Writes a value: `(value) => "€" + value`.                                                                                                          |
| `rowTitle`     | `string`                                       | —                                                  | What the rows are: "Weekday". Written beside them.                                                                                                 |
| `columnTitle`  | `string`                                       | —                                                  | What the columns are: "Hour". Written under them.                                                                                                  |
| `height`       | `number \| string`                             | `32` pixels for each row                           | Height of the drawing with its names. A number is pixels.                                                                                          |
| `renderDetail` | `((row: number, column: number) => ReactNode)` | —                                                  | More about one square, under its value in the tooltip.                                                                                             |
| `label`        | `string`                                       | —                                                  | Required. What it shows: "Revenue by month". The accessible name. It is not drawn.                                                                 |
| `animate`      | `boolean`                                      | `true`                                             | Draws itself in when it appears.                                                                                                                   |
| `empty`        | `ReactNode`                                    | —                                                  | Shown instead of the drawing when there are no values.                                                                                             |
| `dataTable`    | `"hidden" \| "visible" \| false`               | —                                                  | The numbers as a table, in the HTML. `"hidden"` is for screen readers and search engines only, and `"visible"` shows it under the chart.           |
| `locale`       | `string`                                       | —                                                  | Locale for writing numbers and dates. The browser's by default.                                                                                    |
| `messages`     | `Messages`                                     | —                                                  | Replaces the built-in strings, for translation.                                                                                                    |

`className`, `style`, `ref` and native attributes reach the root. `classNames` takes a class for each inner part.

## Design notes

Provenance is in `docs/references.md`.

- Columns run from left to right in every language, because they are often hours.
- It draws itself once when it appears, except for people who asked for less motion.

## CSS contract

The `.uir-chart` classes are shared by all charts, and their styles are in `line-chart.css`.

```
.uir-heatmap-chart              data-animate, data-values
.uir-heatmap-chart__cell      data-active, data-level, data-tone
.uir-heatmap-chart__value
.uir-heatmap-chart__legend
.uir-heatmap-chart__swatch    data-level, data-tone
.uir-chart__body
.uir-chart__title             data-side
.uir-chart__axis              data-side, data-wrap
.uir-chart__tick              data-edge
.uir-chart__plot
.uir-chart__svg
.uir-chart__bars
.uir-chart__mark              data-shape, data-slot, data-tone
.uir-chart__tooltip           data-side
.uir-chart__tooltip-title
.uir-chart__tooltip-row
.uir-chart__tooltip-label
.uir-chart__tooltip-value
.uir-chart__tooltip-detail
.uir-chart__empty
.uir-chart__table
```

Variables: `--uir-chart-duration`, `--uir-chart-label-color`, `--uir-chart-label-width`, `--uir-chart-ring`, `--uir-chart-table-height`, `--uir-heatmap-chart-empty`, `--uir-heatmap-chart-gap`, `--uir-heatmap-chart-radius`, `--uir-heatmap-chart-zero`. They are read, and never declared.

## Keyboard

- The arrow keys go from square to square, `Home` and `End` to the first and the last, and `Escape` hides the value.

## Accessibility

- The chart is one stop for `Tab`. It is a group named after `label` with the first and last names and the lowest and highest value, and each square that the arrow keys reach is read out.
- Colour cannot be read exactly. The value is in the tooltip, and in the square with `showValues`.
- `dataTable="hidden"` puts every number in the HTML as a table, for a screen reader to go through and for a search engine to find. `"visible"` shows it under the chart.
