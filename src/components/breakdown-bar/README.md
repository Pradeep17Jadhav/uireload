# BreakdownBar

A single bar that shows how a whole is divided, with a name and share for each part.

A ready-made block, built on `List` and `Text`.

```tsx
<BreakdownBar
  label="Spending"
  items={[
    { label: "Rent", value: 1200 },
    { label: "Food", value: 450 },
    { label: "Travel", value: 350 },
  ]}
/>
```

## Usage

- The shares are worked out from the sum of the parts. With `total`, what they leave over is drawn as empty.
- `formatValue` writes the amount in place of the share.
- The parts take the tones in turn. Give each a `tone` or a `color` when it has the same one elsewhere.
- `legend="list"` puts one part on each line, `bottom` wraps them, and `none` leaves the bar alone.
- `summary` sits at the end of the label's line, for the total.
- Two to six parts fit well. For progress of one thing, use `Loader`.

## Props

| Prop          | Type                                         | Default                    | Notes                                                                               |
| ------------- | -------------------------------------------- | -------------------------- | ----------------------------------------------------------------------------------- |
| `items`       | `readonly BreakdownBarItem[]`                | —                          | The parts, in order.                                                                |
| `label`       | `string`                                     | —                          | What is divided: "Spending". The accessible name, and the heading with `showLabel`. |
| `total`       | `number`                                     | `their sum`                | The whole. What the parts leave over is drawn as empty.                             |
| `showLabel`   | `boolean`                                    | `true`                     | Shows the label above the bar.                                                      |
| `summary`     | `ReactNode`                                  | —                          | At the end of the label's line, such as the total.                                  |
| `formatValue` | `((value: number, share: number) => string)` | `the share, such as "40%"` | The amount as text. Shown in the legend.                                            |
| `legend`      | `"bottom" \| "list" \| "none"`               | `"bottom"`                 | Where the names are. `none` keeps them for screen readers only.                     |
| `size`        | `Size`                                       | `"md"`                     | Height of the bar.                                                                  |
| `messages`    | `Messages`                                   | —                          | Replaces the built-in strings, for translation.                                     |

`className`, `style`, `ref` and native attributes reach the root. `classNames` takes a class for each inner part.

## Design notes

Provenance is in `docs/references.md`.

- A share is rounded to a whole number, so they may add up to 99 or 101.

## CSS contract

```
.uir-breakdown-bar           data-size
.uir-breakdown-bar__header
.uir-breakdown-bar__title
.uir-breakdown-bar__summary
.uir-breakdown-bar__bar
.uir-breakdown-bar__segment  data-tone
.uir-breakdown-bar__rest
.uir-breakdown-bar__legend   data-layout
.uir-breakdown-bar__item
.uir-breakdown-bar__mark     data-tone
.uir-breakdown-bar__label
.uir-breakdown-bar__value
```

Variables (read, never declared): `--uir-breakdown-bar-gap`, `--uir-breakdown-bar-height`, `--uir-breakdown-bar-radius`, `--uir-breakdown-bar-track`.

## Keyboard

- None. It is not a control.

## Accessibility

- The names and shares are a list, which a screen reader reads in place of the bar.
- With `legend="none"` the bar is an image that holds the same words.
- There is a gap between the parts, so that they can be told apart without colour.

## Gaps

- It cannot be pressed, and shows one bar. For more, use `BarChart` with `stacked`.
