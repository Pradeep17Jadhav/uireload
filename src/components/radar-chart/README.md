# RadarChart

Scores on several scales, drawn around a middle as one shape.

```tsx
<RadarChart
  label="Review"
  labels={["Quality", "Speed", "Price", "Service", "Range"]}
  max={100}
  series={[{ label: "This year", values: [82, 64, 71, 90, 55] }]}
/>
```

## Usage

- All `labels` share one scale, so bring the scores to the same one first, such as 0 to 100.
- Three to eight labels work well. With two there is no shape.
- One to three series. More cover each other, and `BarChart` is easier to read.
- `shape` draws the rings as a `polygon` or a `circle`.
- Put related labels beside each other: the shape depends on their order.
- `dataTable` adds the numbers as a table, which everybody sees with `"visible"` and only screen readers and search engines get with `"hidden"`. `--uir-chart-table-height` makes a long one scroll.

## Props

| Prop                   | Type                             | Default                         | Notes                                                                                                                                    |
| ---------------------- | -------------------------------- | ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `labels`               | `readonly string[]`              | —                               | Required. What is scored, from the top and clockwise. Three or more, and best no more than eight.                                        |
| `series`               | `readonly RadarChartSeries[]`    | —                               | Required. The shapes. More than three cover each other.                                                                                  |
| `min`                  | `number`                         | `0`                             | The value in the middle.                                                                                                                 |
| `max`                  | `number`                         | —                               | The value at the edge. Chosen to fit the values by default.                                                                              |
| `shape`                | `"polygon" \| "circle"`          | `"polygon"`                     | What the rings look like.                                                                                                                |
| `formatValue`          | `((value: number) => string)`    | —                               | Writes a value.                                                                                                                          |
| `renderDetail`         | `((index: number) => ReactNode)` | —                               | More about one label, under its values in the tooltip.                                                                                   |
| `label`                | `string`                         | —                               | Required. What it shows: "Revenue by month". The accessible name. It is not drawn.                                                       |
| `height`               | `number \| string`               | `280`                           | Height of the drawing with its axes, without the legend. A number is pixels.                                                             |
| `animate`              | `boolean`                        | `true`                          | Draws itself in when it appears.                                                                                                         |
| `empty`                | `ReactNode`                      | —                               | Shown instead of the drawing when there are no values.                                                                                   |
| `dataTable`            | `"hidden" \| "visible" \| false` | —                               | The numbers as a table, in the HTML. `"hidden"` is for screen readers and search engines only, and `"visible"` shows it under the chart. |
| `locale`               | `string`                         | —                               | Locale for writing numbers and dates. The browser's by default.                                                                          |
| `messages`             | `Messages`                       | —                               | Replaces the built-in strings, for translation.                                                                                          |
| `legend`               | `"top" \| "bottom" \| "none"`    | `"top"` with two or more series | Where the names of the series are. Each one there hides and shows its series.                                                            |
| `hiddenSeries`         | `readonly string[]`              | —                               | The series that are hidden, by `id` or `label`.                                                                                          |
| `defaultHiddenSeries`  | `readonly string[]`              | —                               | The series that are hidden at first.                                                                                                     |
| `onHiddenSeriesChange` | `((hidden: string[]) => void)`   | —                               | Called with the hidden series when somebody hides or shows one.                                                                          |

`className`, `style`, `ref` and native attributes reach the root. `classNames` takes a class for each inner part.

## Design notes

Provenance is in `docs/references.md`.

- The labels go clockwise from the top in every language.
- A hidden series still counts for the scale, so the others do not change size.
- It draws itself once when it appears, except for people who asked for less motion.

## CSS contract

The `.uir-chart` classes are shared by all charts, and their styles are in `line-chart.css`.

```
.uir-radar-chart                data-animate
.uir-radar-chart__label       data-active
.uir-radar-chart__shapes
.uir-radar-chart__shape       data-slot, data-tone
.uir-radar-chart__dot         data-active
.uir-chart__legend
.uir-chart__legend-item
.uir-chart__mark              data-shape, data-slot, data-tone
.uir-chart__body
.uir-chart__plot
.uir-chart__svg
.uir-chart__grid              data-zero
.uir-chart__area
.uir-chart__line
.uir-chart__tooltip           data-side
.uir-chart__tooltip-title
.uir-chart__tooltip-row
.uir-chart__tooltip-label
.uir-chart__tooltip-value
.uir-chart__tooltip-detail
.uir-chart__empty
.uir-chart__table
```

Variables: `--uir-chart-1` to `--uir-chart-8`, `--uir-chart-area-opacity`, `--uir-chart-duration`, `--uir-chart-grid`, `--uir-chart-label-color`, `--uir-chart-line-width`, `--uir-chart-table-height`, `--uir-chart-zero`, `--uir-radar-chart-dot-size`. The numbered ones are in every theme, and the others are read and never declared.

## Keyboard

- `ArrowRight` goes clockwise from label to label and `ArrowLeft` back, `Home` and `End` go to the first and the last, and `Escape` hides the values.
- Each name in the legend is a button that hides or shows its series.

## Accessibility

- The chart is one stop for `Tab`. It is a group named after `label` with every score, and each label that the arrow keys reach is read out with its values.
- `dataTable="hidden"` puts every number in the HTML as a table, for a screen reader to go through and for a search engine to find. `"visible"` shows it under the chart.
