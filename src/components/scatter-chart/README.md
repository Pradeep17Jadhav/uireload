# ScatterChart

A point for each pair of numbers, to see whether one goes with the other.

```tsx
<ScatterChart
  label="Rent by size"
  xTitle="Size"
  yTitle="Rent"
  series={[
    {
      label: "Flats",
      points: [
        { x: 42, y: 780 },
        { x: 65, y: 990 },
        { x: 88, y: 1350 },
      ],
    },
  ]}
/>
```

## Usage

- `xTitle` and `yTitle` say what the two numbers are, beside the axes and in the tooltip.
- `formatX` and `formatY` get `"axis"` as their second argument where the text has to be short.
- `lines` draws dashed lines between two places, such as where the plan and the result are the same.
- `negativeTone` of a series colours the points below 0.
- Up to three series can be told apart. For more, use several charts.
- Keep `series` the same object between renders, such as with `useMemo`, when there are thousands of points.
- `dataTable` adds the numbers as a table, which everybody sees with `"visible"` and only screen readers and search engines get with `"hidden"`. `--uir-chart-table-height` makes a long one scroll.

## Props

| Prop                   | Type                                                                    | Default                         | Notes                                                                                                                                    |
| ---------------------- | ----------------------------------------------------------------------- | ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `series`               | `readonly ScatterChartSeries[]`                                         | —                               | Required. The groups of points.                                                                                                          |
| `xTitle`               | `string`                                                                | —                               | Required. What goes from left to right: "Hours open". Written under the axis and in the tooltip.                                         |
| `yTitle`               | `string`                                                                | —                               | Required. What goes from bottom to top: "Profit". Written beside the axis and in the tooltip.                                            |
| `xMin`                 | `number`                                                                | —                               | The start of the scale from left to right. Chosen to fit the points by default.                                                          |
| `xMax`                 | `number`                                                                | —                               | The end of the scale from left to right.                                                                                                 |
| `yMin`                 | `number`                                                                | —                               | The start of the scale from bottom to top. Chosen to fit the points by default.                                                          |
| `yMax`                 | `number`                                                                | —                               | The end of the scale from bottom to top.                                                                                                 |
| `formatX`              | `((value: number, place: ChartNumberPlace) => string)`                  | —                               | Writes an `x`. `place` is `axis` where it has to be short.                                                                               |
| `formatY`              | `((value: number, place: ChartNumberPlace) => string)`                  | —                               | Writes a `y`. `place` is `axis` where it has to be short.                                                                                |
| `lines`                | `readonly ScatterChartLine[]`                                           | —                               | Dashed lines between two places, such as a target or a trend.                                                                            |
| `showGrid`             | `boolean`                                                               | `true`                          | Lines across the chart at the values of the axes.                                                                                        |
| `renderDetail`         | `((point: ScatterChartPoint, series: ScatterChartSeries) => ReactNode)` | —                               | More about one point, under its values in the tooltip.                                                                                   |
| `label`                | `string`                                                                | —                               | Required. What it shows: "Revenue by month". The accessible name. It is not drawn.                                                       |
| `height`               | `number \| string`                                                      | `280`                           | Height of the drawing with its axes, without the legend. A number is pixels.                                                             |
| `animate`              | `boolean`                                                               | `true`                          | Draws itself in when it appears.                                                                                                         |
| `empty`                | `ReactNode`                                                             | —                               | Shown instead of the drawing when there are no values.                                                                                   |
| `dataTable`            | `"hidden" \| "visible" \| false`                                        | —                               | The numbers as a table, in the HTML. `"hidden"` is for screen readers and search engines only, and `"visible"` shows it under the chart. |
| `locale`               | `string`                                                                | —                               | Locale for writing numbers and dates. The browser's by default.                                                                          |
| `messages`             | `Messages`                                                              | —                               | Replaces the built-in strings, for translation.                                                                                          |
| `legend`               | `"top" \| "bottom" \| "none"`                                           | `"top"` with two or more series | Where the names of the series are. Each one there hides and shows its series.                                                            |
| `hiddenSeries`         | `readonly string[]`                                                     | —                               | The series that are hidden, by `id` or `label`.                                                                                          |
| `defaultHiddenSeries`  | `readonly string[]`                                                     | —                               | The series that are hidden at first.                                                                                                     |
| `onHiddenSeriesChange` | `((hidden: string[]) => void)`                                          | —                               | Called with the hidden series when somebody hides or shows one.                                                                          |

`className`, `style`, `ref` and native attributes reach the root. `classNames` takes a class for each inner part.

## Design notes

Provenance is in `docs/references.md`.

- The pointer finds the nearest point, so it does not have to be on it.
- Above 500 points, those of one colour are drawn as one shape. The page stays fast, and the rings between points go away.
- It draws itself once when it appears, except for people who asked for less motion.

## CSS contract

The `.uir-chart` classes are shared by all charts, and their styles are in `line-chart.css`.

```
.uir-scatter-chart              data-animate
.uir-scatter-chart__dots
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
.uir-chart__dot               data-active
.uir-chart__reference         data-tone
.uir-chart__reference-label   data-low
.uir-chart__tooltip           data-side
.uir-chart__tooltip-title
.uir-chart__tooltip-row
.uir-chart__tooltip-label
.uir-chart__tooltip-value
.uir-chart__tooltip-detail
.uir-chart__empty
.uir-chart__table
```

Variables: `--uir-chart-1` to `--uir-chart-8`, `--uir-chart-dot-size`, `--uir-chart-duration`, `--uir-chart-grid`, `--uir-chart-label-color`, `--uir-chart-label-width`, `--uir-chart-reference`, `--uir-chart-ring`, `--uir-chart-table-height`, `--uir-chart-zero`, `--uir-scatter-chart-dot-size`. The numbered ones are in every theme, and the others are read and never declared.

## Keyboard

- `ArrowLeft` and `ArrowRight` go from point to point by their place from left to right, `Home` and `End` to the first and the last, and `Escape` hides the values.
- Each name in the legend is a button that hides or shows its series.

## Accessibility

- The chart is one stop for `Tab`. It is a group named after `label` with the two scales, and each point that the arrow keys reach is read out.
- `dataTable="hidden"` puts every number in the HTML as a table, for a screen reader to go through and for a search engine to find. `"visible"` shows it under the chart.
