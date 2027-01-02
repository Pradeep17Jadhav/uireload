# PieChart

Slices of a ring or a circle, that show how a whole is divided.

```tsx
<PieChart
  label="Spending"
  center="€2,000"
  items={[
    { label: "Rent", value: 1200 },
    { label: "Food", value: 450 },
    { label: "Travel", value: 350 },
  ]}
/>
```

## Usage

- `type` is `donut` or `pie`, and `center` is what stands in the middle of a donut, such as the total.
- The share of each slice is written beside its name. `formatValue` gets the amount and the share, and writes something else.
- `legend` puts the names at the side or under the circle. With `none` they are only in the tooltip.
- There are eight colours, and slices after the eighth are grey. Six are easy to read, so put the small ones together as "Other".
- Zero and less take no room, but keep their place in the legend.
- To compare parts of about the same size, use `BarChart` or `BarList`: lengths are easier to compare than angles.
- `dataTable` adds the numbers as a table, which everybody sees with `"visible"` and only screen readers and search engines get with `"hidden"`. `--uir-chart-table-height` makes a long one scroll.

## Props

| Prop          | Type                                         | Default                  | Notes                                                                                                                                    |
| ------------- | -------------------------------------------- | ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `items`       | `readonly PieChartItem[]`                    | —                        | Required. The slices, from the top and clockwise.                                                                                        |
| `type`        | `"donut" \| "pie"`                           | `"donut"`                | A ring, or a full circle.                                                                                                                |
| `center`      | `ReactNode`                                  | —                        | In the middle of a donut, such as the total.                                                                                             |
| `size`        | `number \| string`                           | `200`                    | Width of the circle. A number is pixels. It gets smaller where there is less room.                                                       |
| `legend`      | `"side" \| "bottom" \| "none"`               | `"side"`                 | Where the names and shares are. `none` keeps them for the tooltip and screen readers.                                                    |
| `formatValue` | `((value: number, share: number) => string)` | the share, such as "40%" | The amount as text, in the legend and the tooltip. The share is from 0 to 1.                                                             |
| `label`       | `string`                                     | —                        | Required. What it shows: "Revenue by month". The accessible name. It is not drawn.                                                       |
| `animate`     | `boolean`                                    | `true`                   | Draws itself in when it appears.                                                                                                         |
| `empty`       | `ReactNode`                                  | —                        | Shown instead of the drawing when there are no values.                                                                                   |
| `dataTable`   | `"hidden" \| "visible" \| false`             | —                        | The numbers as a table, in the HTML. `"hidden"` is for screen readers and search engines only, and `"visible"` shows it under the chart. |
| `locale`      | `string`                                     | —                        | Locale for writing numbers and dates. The browser's by default.                                                                          |
| `messages`    | `Messages`                                   | —                        | Replaces the built-in strings, for translation.                                                                                          |

`className`, `style`, `ref` and native attributes reach the root. `classNames` takes a class for each inner part.

## Design notes

Provenance is in `docs/references.md`.

- The slices begin at the top and go clockwise in every language.
- It draws itself once when it appears, except for people who asked for less motion.

## CSS contract

The `.uir-chart` classes are shared by all charts, and their styles are in `line-chart.css`.

```
.uir-pie-chart                  data-animate, data-legend
.uir-pie-chart__plot
.uir-pie-chart__center
.uir-chart__svg
.uir-chart__slice             data-dimmed, data-slot, data-tone, data-whole
.uir-pie-chart__legend
.uir-pie-chart__item          data-active
.uir-pie-chart__label
.uir-pie-chart__value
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

Variables: `--uir-chart-1` to `--uir-chart-8`, `--uir-chart-duration`, `--uir-chart-ring`, `--uir-chart-table-height`. The numbered ones are in every theme, and the others are read and never declared.

## Keyboard

- `ArrowLeft` and `ArrowRight` go from slice to slice, `Home` and `End` to the first and the last, and `Escape` leaves them.

## Accessibility

- The circle is one stop for `Tab`. It is a group named after `label` with every name and share, so the legend beside it is not read a second time.
- The names stand beside the slices, so the colour is not the only way to tell them apart. Keep the legend when there are more than two.
- `dataTable="hidden"` puts every number in the HTML as a table, for a screen reader to go through and for a search engine to find. `"visible"` shows it under the chart.
