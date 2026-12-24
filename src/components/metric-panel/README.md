# MetricPanel

One headline figure, how it has changed, and the figures behind it.

A secondary component: built on `Tile`, `Text` and `Chip`.

```tsx
<MetricPanel
  label="Portfolio value"
  value="₹15,12,480"
  trend={{ value: "2.4%", direction: "up" }}
  caption="Updated 2 minutes ago"
  items={[
    { label: "Invested", value: "₹12,40,000" },
    { label: "Returns", value: "₹2,72,480" },
  ]}
/>
```

## Usage

- `label` and `value` are required. Format the value yourself: the panel does not know your currency or locale.
- `trend` has a `value`, and an optional `direction` and `tone`. Up is `success` and down is `danger` unless you say otherwise, so set `tone` for a figure where up is bad.
- `items` are the supporting figures, in a row that wraps.
- `children` go between the figure and the items: a chart, or a `Loader` for progress to a goal.
- `variant` is how much the panel stands out: `ghost`, `outline` (the default), `soft` or `solid`. `tone` colours `soft` and `solid`.
- For several figures of equal weight, use `StatGroup`.

## Props

| Prop        | Type                               | Default     | Notes                                                                                                 |
| ----------- | ---------------------------------- | ----------- | ----------------------------------------------------------------------------------------------------- |
| `label`     | `ReactNode`                        | required    | What the main figure measures.                                                                        |
| `value`     | `ReactNode`                        | required    | The main figure.                                                                                      |
| `trend`     | `MetricPanelTrend`                 | —           | How it has changed.                                                                                   |
| `caption`   | `ReactNode`                        | —           | A quiet line under the figure, such as when it was updated.                                           |
| `items`     | `readonly MetricPanelItem[]`       | —           | Supporting figures, in a row under a hairline.                                                        |
| `actions`   | `ReactNode`                        | —           | A control at the end of the first row, such as a period `Select`.                                     |
| `children`  | `ReactNode`                        | —           | Anything between the figure and the supporting ones: a chart, a `Loader`.                             |
| `variant`   | `Variant`                          | `"outline"` | How much the panel stands out, from `ghost` (no surface) to `solid`.                                  |
| `tone`      | `Tone`                             | `"primary"` | Colour of the panel when `soft` or `solid`.                                                           |
| `elevation` | `"flat" \| "raised" \| "floating"` | `"flat"`    | How far the card seems to be above the page.                                                          |
| `size`      | `Size`                             | `"md"`      | Size of the figure and the space around it.                                                           |
| `labelAs`   | `ElementType`                      | `"h3"`      | The label's element.                                                                                  |
| `messages`  | `Messages`                         | —           | Replaces the built-in strings, for translation. `UIReloadConfigProvider` sets them for the whole app. |

`className`, `classNames`, `style`, `ref` and native attributes reach the root.

## Design notes

Provenance is in `docs/references.md`.

## CSS contract

```
.uir-metric-panel               data-variant, data-size, data-tone
.uir-metric-panel__body
.uir-metric-panel__header
.uir-metric-panel__label
.uir-metric-panel__actions
.uir-metric-panel__figure
.uir-metric-panel__value
.uir-metric-panel__trend        data-direction
.uir-metric-panel__caption
.uir-metric-panel__content
.uir-metric-panel__items
.uir-metric-panel__item
.uir-metric-panel__item-label
.uir-metric-panel__item-value
```

Variables (read, never declared): `--uir-metric-panel-fill`, `--uir-metric-panel-item-min`, `--uir-metric-panel-value-size`.

## Accessibility

- The label is a heading, `h3` by default, so the panel can be found by name. Change the rank with `labelAs`.
- A trend's direction is read out as "Up" or "Down" before its value, so it does not depend on the arrow or the colour.
- The supporting figures are a `<dl>`.
