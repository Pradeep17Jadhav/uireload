# Sparkline

A tiny chart without axes, to show which way a number goes, beside it in a card or a table.

```tsx
<Sparkline label="Orders" values={[12, 18, 14, 22, 19, 27]} type="area" dots="last" />
```

## Usage

- `type` is `line`, `area` or `bar`. Bars start at zero, and lines at their lowest value. `min` and `max` set the scale, so that several can be compared.
- `tone="trend"` is green when it ends higher than it started, and red when lower. `lowerIsBetter` turns that round, for costs.
- `null` in `values` leaves a gap.
- `showValue` writes the last value beside it, and `formatValue` says how.
- `interactive` shows each value under the pointer and with the arrow keys. In a table leave it off, or every row is a stop for `Tab`.
- `fullWidth` fills a card. Otherwise it is 96 by 28 pixels.
- It shows a direction, not exact numbers. Use `LineChart` or `BarChart` where people need to read values off.

## Props

| Prop            | Type                                               | Default     | Notes                                                                                                                      |
| --------------- | -------------------------------------------------- | ----------- | -------------------------------------------------------------------------------------------------------------------------- |
| `values`        | `readonly (number \| null \| SparklinePoint)[]`    | —           | The values, oldest first. `null` leaves a gap.                                                                             |
| `label`         | `string`                                           | —           | What the values are: "Orders". Read out before a summary of them.                                                          |
| `type`          | `"line" \| "area" \| "bar"`                        | `"line"`    | What it is drawn as.                                                                                                       |
| `curve`         | `"smooth" \| "straight" \| "step"`                 | `"smooth"`  | How the points are joined.                                                                                                 |
| `tone`          | `Tone \| "trend"`                                  | `"primary"` | Colour. `trend` is green when the last value is above the first, red when it is below, and neutral when they are the same. |
| `lowerIsBetter` | `boolean`                                          | `false`     | For `tone="trend"`: down is the good way, as for costs or errors.                                                          |
| `width`         | `number \| string`                                 | `96`        | Width. A number is pixels.                                                                                                 |
| `height`        | `number \| string`                                 | `28`        | Height. A number is pixels.                                                                                                |
| `fullWidth`     | `boolean`                                          | `false`     | Fills the width there is.                                                                                                  |
| `strokeWidth`   | `number`                                           | `2`         | Width of the line, in pixels.                                                                                              |
| `min`           | `number`                                           | —           | The value at the bottom. The lowest one by default, and 0 for bars.                                                        |
| `max`           | `number`                                           | —           | The value at the top. The highest one by default.                                                                          |
| `baseline`      | `number`                                           | —           | A dashed line at this value, such as a target.                                                                             |
| `dots`          | `"none" \| "last" \| "extremes" \| "all"`          | `"none"`    | Dots on the line: the last value, the lowest and the highest, or none.                                                     |
| `showValue`     | `boolean \| ((last: number \| null) => ReactNode)` | `false`     | Writes the last value beside the line. A function draws something of its own.                                              |
| `interactive`   | `boolean`                                          | `false`     | Shows each value under the pointer, and with the arrow keys. It takes a stop for Tab.                                      |
| `formatValue`   | `((value: number) => string)`                      | —           | Writes a value: `(value) => "€" + value`.                                                                                  |
| `animate`       | `boolean`                                          | `true`      | Draws itself from the start when it appears.                                                                               |
| `locale`        | `string`                                           | —           | Locale for writing numbers. The browser's by default.                                                                      |
| `messages`      | `Messages`                                         | —           | Replaces the built-in strings, for translation.                                                                            |

`className`, `style`, `ref` and native attributes reach the root. `classNames` takes a class for each inner part, and `slotProps` its attributes.

## Design notes

Provenance is in `docs/references.md`.

- Time runs from left to right in every language, as in other charts.
- The smooth curve never goes above or below the values it joins.
- It draws itself once when it appears, except for people who asked for less motion.

## CSS contract

```
.uir-sparkline             data-animate, data-full-width, data-tone, data-type
.uir-sparkline__plot
.uir-sparkline__svg
.uir-sparkline__from
.uir-sparkline__to
.uir-sparkline__bar        data-active, data-last
.uir-sparkline__area
.uir-sparkline__line
.uir-sparkline__baseline
.uir-sparkline__dot        data-active, data-extreme
.uir-sparkline__tooltip    data-side
.uir-sparkline__value
```

Variables (read, never declared): `--uir-sparkline-area-opacity`, `--uir-sparkline-bar-opacity`, `--uir-sparkline-baseline`, `--uir-sparkline-color`, `--uir-sparkline-dot-ring`, `--uir-sparkline-duration`.

## Keyboard

- Only with `interactive`: the arrow keys go from value to value, `Home` and `End` to the first and the last, and `Escape` hides the value.

## Accessibility

- It is an image named after `label` and a summary: "Orders: from 12 to 27, lowest 12, highest 27".
- With `interactive` it is a group with that name, and each value is read out.
- Colour is not the only sign of `trend`: the line shows it, and the summary says it.
