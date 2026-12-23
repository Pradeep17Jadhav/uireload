# Meter

Where a value lies on a scale with a start and an end: storage used, a score, a price between its lowest and highest.

```tsx
<Meter
  label="Storage"
  value={72}
  formatValue={(value) => `${value} GB`}
  zones={[
    { upTo: 60, tone: "success", label: "Healthy" },
    { upTo: 85, tone: "warning", label: "Nearly full" },
    { upTo: 100, tone: "danger", label: "Full" },
  ]}
/>
```

## Usage

- For a level that goes up and down. A task that moves to its end is a `Loader` or a `ProgressRing`, and parts of a whole are a `BreakdownBar`.
- `variant="marker"` puts a mark on the whole scale instead of filling it, and `gauge` draws half a circle.
- `zones` give parts of the scale a colour, and the value takes the colour of the part it is in. Give each a `label`, or its meaning is in the colour only.
- `target` draws a line at a goal or a limit. `targetLabel` says what it is.
- `showRange` writes the start and the end of the scale under it.
- A value outside the scale is drawn at its end, and still written as it is.

## Props

| Prop          | Type                           | Default     | Notes                                                                                           |
| ------------- | ------------------------------ | ----------- | ----------------------------------------------------------------------------------------------- |
| `value`       | `number`                       | —           | Where on the scale it is.                                                                       |
| `min`         | `number`                       | `0`         | The start of the scale.                                                                         |
| `max`         | `number`                       | `100`       | The end of the scale.                                                                           |
| `label`       | `string`                       | —           | What is measured: "Storage". The accessible name, and the text above with `showLabel`.          |
| `showLabel`   | `boolean`                      | `true`      | Shows the label.                                                                                |
| `showValue`   | `boolean`                      | `true`      | Shows the value.                                                                                |
| `formatValue` | `((value: number) => string)`  | —           | Writes a value: `(value) => value + " GB"`.                                                     |
| `variant`     | `"bar" \| "marker" \| "gauge"` | `"bar"`     | `bar` fills up to the value, `marker` puts a mark on the whole scale, `gauge` is half a circle. |
| `zones`       | `readonly MeterZone[]`         | —           | Parts of the scale with their own colour. The value takes the colour of the part it is in.      |
| `tone`        | `Tone`                         | `"primary"` | Colour without `zones`.                                                                         |
| `target`      | `number`                       | —           | A line on the scale, such as a goal or a limit.                                                 |
| `targetLabel` | `string`                       | —           | What the line is: "Goal". Read out with the value.                                              |
| `showRange`   | `boolean`                      | `false`     | Writes the start and the end of the scale under it.                                             |
| `caption`     | `ReactNode`                    | —           | Text under the scale.                                                                           |
| `size`        | `Size`                         | `"md"`      | Height of the scale, or width of the gauge.                                                     |
| `locale`      | `string`                       | —           | Locale for writing numbers. The browser's by default.                                           |
| `messages`    | `Messages`                     | —           | Replaces the built-in strings, for translation.                                                 |

`className`, `style`, `ref` and native attributes reach the root. `classNames` takes a class for each inner part.

## Design notes

Provenance is in `docs/references.md`.

- The scale is written by `formatValue`, or in the numbers of the `locale`.

## CSS contract

```
.uir-meter__label
.uir-meter__value
.uir-meter                 data-size, data-tone, data-variant
.uir-meter__header
.uir-meter__track          data-zoned
.uir-meter__gauge
.uir-meter__arc            data-empty, data-tone
.uir-meter__arc-value      data-empty
.uir-meter__gauge-target
.uir-meter__zone           data-last, data-tone
.uir-meter__fill
.uir-meter__marker
.uir-meter__target
.uir-meter__range
.uir-meter__caption
```

Variables (read, never declared): `--uir-meter-color`, `--uir-meter-gauge-width`, `--uir-meter-height`, `--uir-meter-marker-ring`, `--uir-meter-track`, `--uir-meter-zone-opacity`.

## Keyboard

- None. It cannot be changed by the user. Use a `Slider` for that.

## Accessibility

- It has the role `meter`, with its name, limits and value.
- The words of the value have the zone and the target in them: "72 GB, Nearly full, Limit: 90 GB".
