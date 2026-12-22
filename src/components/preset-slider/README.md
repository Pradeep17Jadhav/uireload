# PresetSlider

One number to drag, type or pick from a few ready values.

A secondary component, built on `Button`, `NumberField` and `Slider`.

```tsx
<PresetSlider
  label="Loan amount"
  value={amount}
  onValueChange={setAmount}
  min={1000}
  max={50000}
  step={500}
  presets={[5000, 10000, 25000]}
  format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
/>
```

## Usage

- The slider, the field and the presets share one value.
- `onValueChange` reports every change, also while the thumb is dragged. `onValueCommit` waits until it is let go. Use that one to load something.
- `presets` are numbers, or numbers with a `label` such as "Popular".
- `showInput={false}` leaves out the field.
- `format` and `locale` write the number, as in `NumberField`.
- It brings its own label, so it needs no `FormField`.

## Props

| Prop             | Type                                  | Default     | Notes                                                                      |
| ---------------- | ------------------------------------- | ----------- | -------------------------------------------------------------------------- |
| `label`          | `string`                              | —           | What is chosen: "Loan amount". Shown above the slider.                     |
| `value`          | `number`                              | —           | The value, when you control it.                                            |
| `defaultValue`   | `number`                              | `min`       | The value it starts with.                                                  |
| `onValueChange`  | `((value: number) => void)`           | —           | Called with the new value, also while the thumb is dragged.                |
| `onValueCommit`  | `((value: number) => void)`           | —           | Called once the thumb is let go, a preset is pressed or a number is typed. |
| `min`            | `number`                              | `0`         | The lowest value.                                                          |
| `max`            | `number`                              | `100`       | The highest value.                                                         |
| `step`           | `number`                              | `1`         | The distance between two values.                                           |
| `presets`        | `readonly (number \| SliderPreset)[]` | —           | Values with a button under the slider.                                     |
| `showInput`      | `boolean`                             | `true`      | Shows a field to type the number in.                                       |
| `format`         | `Intl.NumberFormatOptions`            | —           | How the number is written, in the options of `Intl.NumberFormat`.          |
| `locale`         | `string`                              | `"en-US"`   | Language of the number, such as `"en-IN"`.                                 |
| `startAdornment` | `ReactNode`                           | —           | Before the number in the field.                                            |
| `endAdornment`   | `ReactNode`                           | —           | After the number in the field, such as "months".                           |
| `helperText`     | `ReactNode`                           | —           | Help under the slider.                                                     |
| `disabled`       | `boolean`                             | `false`     | Stops changes.                                                             |
| `size`           | `Size`                                | `"md"`      | Size of all three.                                                         |
| `tone`           | `Tone`                                | `"primary"` | Colour of the slider and the chosen preset.                                |
| `name`           | `string`                              | —           | Name of the value in a form.                                               |
| `messages`       | `Messages`                            | —           | Replaces the built-in strings, for translation.                            |

`className`, `style`, `ref` and native attributes reach the root. `classNames` takes a class for each inner part.

## Design notes

Provenance is in `docs/references.md`.

## CSS contract

```
.uir-preset-slider           data-size
.uir-preset-slider__main
.uir-preset-slider__slider
.uir-preset-slider__input
.uir-preset-slider__presets
.uir-preset-slider__preset
```

Variables (read, never declared): `--uir-preset-slider-input-width`.

## Keyboard

- The keys of the slider are those of `Slider`, and the keys of the field those of `NumberField`.
- Each preset is a tab stop, and `Enter` or `Space` chooses it.

## Accessibility

- The slider and the field are both named by `label`.
- The presets are a group. The chosen one has `aria-pressed`.
- The slider reads the formatted value.

## Gaps

- One value. For a range, use `Slider` with two thumbs.
