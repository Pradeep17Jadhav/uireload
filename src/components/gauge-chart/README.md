# GaugeChart

A dial with a needle that shows one value on its scale.

```tsx
<GaugeChart
  label="Discipline"
  value={72}
  zones={[
    { upTo: 40, tone: "danger", label: "Weak" },
    { upTo: 70, tone: "warning", label: "Fair" },
    { upTo: 100, tone: "success", label: "Strong" },
  ]}
/>
```

## Usage

- `zones` colour parts of the scale. The one with the value stands out. Without them the dial is filled up to the value.
- `target` is a mark on the scale, and `targetLabel` says what it is.
- `formatValue` gets `"axis"` as its second argument for the numbers around the dial, where it has to be short.
- `size` is its width. Turn off `showTicks` below about 180 pixels.
- It takes much room for one number. In a card or a list, `Meter` says the same in less, also as a half circle.
- `dataTable` adds the numbers as a table, which everybody sees with `"visible"` and only screen readers and search engines get with `"hidden"`. `--uir-chart-table-height` makes a long one scroll.

## Props

| Prop          | Type                                                   | Default     | Notes                                                                                                                                    |
| ------------- | ------------------------------------------------------ | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `value`       | `number`                                               | —           | Required. Where the needle points. Outside the scale it stays at the end.                                                                |
| `min`         | `number`                                               | `0`         | The start of the scale.                                                                                                                  |
| `max`         | `number`                                               | `100`       | The end of the scale.                                                                                                                    |
| `showLabel`   | `boolean`                                              | `true`      | Shows the label under the value.                                                                                                         |
| `formatValue` | `((value: number, place: ChartNumberPlace) => string)` | —           | Writes a value. `place` is `axis` around the dial, where it has to be short.                                                             |
| `zones`       | `readonly GaugeChartZone[]`                            | —           | Parts of the scale with their own colour, such as good and bad.                                                                          |
| `tone`        | `Tone`                                                 | `"primary"` | Colour of the part up to the value, without `zones`.                                                                                     |
| `target`      | `number`                                               | —           | A mark on the scale, such as a goal or a limit.                                                                                          |
| `targetLabel` | `string`                                               | —           | What the mark is: "Goal". Read out with the value.                                                                                       |
| `showTicks`   | `boolean`                                              | `true`      | Writes numbers around the dial.                                                                                                          |
| `size`        | `number \| string`                                     | `240`       | Width of the dial. A number is pixels. It gets smaller where there is less room.                                                         |
| `caption`     | `ReactNode`                                            | —           | Text under the dial.                                                                                                                     |
| `dataTable`   | `"hidden" \| "visible" \| false`                       | —           | The numbers as a table, in the HTML. `"hidden"` is for screen readers and search engines only, and `"visible"` shows it under the chart. |
| `label`       | `string`                                               | —           | Required. What it shows: "Revenue by month". The accessible name. It is not drawn.                                                       |
| `animate`     | `boolean`                                              | `true`      | Draws itself in when it appears.                                                                                                         |
| `locale`      | `string`                                               | —           | Locale for writing numbers and dates. The browser's by default.                                                                          |
| `messages`    | `Messages`                                             | —           | Replaces the built-in strings, for translation.                                                                                          |

`className`, `style`, `ref` and native attributes reach the root. `classNames` takes a class for each inner part.

## Design notes

Provenance is in `docs/references.md`.

- The dial goes clockwise in every language.
- Outside the scale the needle stays at the end, and the text is the real value.
- It draws itself once when it appears, except for people who asked for less motion.

## CSS contract

The `.uir-chart` classes are shared by all charts, and their styles are in `line-chart.css`.

```
.uir-gauge-chart                data-animate
.uir-gauge-chart__dial
.uir-gauge-chart__svg
.uir-gauge-chart__track
.uir-gauge-chart__fill        data-tone
.uir-gauge-chart__zone        data-active, data-tone
.uir-gauge-chart__target
.uir-gauge-chart__needle
.uir-gauge-chart__hub
.uir-gauge-chart__tick
.uir-gauge-chart__value
.uir-gauge-chart__label
.uir-gauge-chart__caption
.uir-chart__table
```

Variables: `--uir-chart-duration`, `--uir-chart-label-color`, `--uir-chart-ring`, `--uir-chart-table-height`, `--uir-gauge-chart-needle`, `--uir-gauge-chart-thickness`, `--uir-gauge-chart-track`, `--uir-gauge-chart-zone-opacity`. They are read, and never declared.

## Keyboard

- None. It is not a stop for `Tab`.

## Accessibility

- It is a meter named after `label`, with the value, the `label` of its zone and the target.
- Give the zones a `label`, or their meaning is in the colour only.
- `dataTable="hidden"` puts every number in the HTML as a table, for a screen reader to go through and for a search engine to find. `"visible"` shows it under the chart.
