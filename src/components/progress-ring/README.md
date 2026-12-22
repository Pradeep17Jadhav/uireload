# ProgressRing

A ring that fills as a known value grows.

```tsx
<ProgressRing label="Storage used" value={72} showValue />
```

## Usage

- `value` counts up to `max`, which is 100. Values outside are drawn at the nearest end.
- `showValue` writes the percentage in the middle. `valueLabel` puts it in other words: "7 of 10 GB". `children` replace it with an icon or a caption.
- `shape="gauge"` leaves a gap at the bottom, for a score or a level.
- `size` takes a named size, a number of pixels or any CSS length. `thickness` follows the diameter.
- While something loads and there is no value, use `Spinner`. For a bar, use `Loader`.

## Props

| Prop         | Type                              | Default     | Notes                                                                                   |
| ------------ | --------------------------------- | ----------- | --------------------------------------------------------------------------------------- |
| `value`      | `number`                          | —           | How far along it is, between 0 and `max`. Values outside are drawn at the nearest end.  |
| `max`        | `number`                          | `100`       | The value of a full ring.                                                               |
| `label`      | `string`                          | —           | What is progressing: "Storage used". Its accessible name.                               |
| `showValue`  | `boolean`                         | `false`     | Writes the value in the middle.                                                         |
| `valueLabel` | `string`                          | —           | The value in words, in the middle and for screen readers. The percentage when left out. |
| `children`   | `ReactNode`                       | —           | Content for the middle, in place of the value: an icon, or a number with a caption.     |
| `size`       | `Size \| number \| (string & {})` | `"md"`      | Diameter: a named size, a number of pixels, or any CSS length.                          |
| `thickness`  | `"thin" \| "regular" \| "thick"`  | `"regular"` | Width of the line, as a share of the diameter.                                          |
| `tone`       | `Tone`                            | `"primary"` | Colour of the filled part.                                                              |
| `shape`      | `"ring" \| "gauge"`               | `"ring"`    | Leaves a gap at the bottom, like a gauge.                                               |
| `slotProps`  | `PartSlotProps<ProgressRingPart>` | —           | Native attributes per inner part.                                                       |

`className`, `style`, `ref` and native attributes reach the root. `classNames` takes a class for each inner part, and `slotProps` its attributes.

## Design notes

Provenance is in `docs/references.md`.

- It is an SVG, so it stays sharp at every size. The text in the middle follows the size of the ring.

## CSS contract

```
.uir-progress-ring           data-size, data-thickness, data-shape, data-tone
.uir-progress-ring__ring
.uir-progress-ring__track
.uir-progress-ring__fill
.uir-progress-ring__content
```

Variables (read, never declared): `--uir-progress-ring-fill`, `--uir-progress-ring-font-size`, `--uir-progress-ring-size`, `--uir-progress-ring-track`.

## Keyboard

- None. It is not a control.

## Accessibility

- The root is a `progressbar` with the value and its limits. `valueLabel` is its `aria-valuetext`.
- Give it a `label`. A ring alone does not say what it measures.
- What is in the middle is hidden from screen readers, because the value is already on the root.
- In forced colours the ring is drawn in the system's text colour.
