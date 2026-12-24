# StatGroup

A strip of short figures, each with a label: four numbers under a hero, or the totals above a table.

A secondary component: built on `Tile`, `Text`, `TrendValue` and `Skeleton`.

```tsx
<StatGroup
  items={[
    { value: "12", label: "projects" },
    { value: "0", label: "overdue tasks" },
    { value: "96%", label: "on schedule" },
  ]}
/>
```

## Usage

- `items` is the figures in reading order. Each has a `value` and a `label`, and can have a `description`, a decorative `icon`, a `hint` that explains the label in a tooltip, and an `id`.
- `layout` is `joined` (the default), one frame with a hairline between cells, or `plain`, with no frame, for a strip inside another surface.
- `columns` defaults to the number of items, up to 4. The strip measures its own width, so it also falls back to two columns in a narrow sidebar on a wide screen. An odd last figure then takes a whole row.
- `tone` colours the figures. The default, `neutral`, is the text colour.
- `trend` on a figure says how much it changed, as a `TrendValue`. Set `lowerIsBetter` for costs. `chart` puts a small chart under it, such as a `Sparkline`, and `tone` colours one figure.
- `loading` shows placeholders in place of the figures.
- For one headline figure with others behind it, use `MetricPanel`.

## Props

| Prop        | Type                               | Default                      | Notes                                                                                                     |
| ----------- | ---------------------------------- | ---------------------------- | --------------------------------------------------------------------------------------------------------- |
| `items`     | `readonly StatGroupItem[]`         | required                     | The figures, in reading order.                                                                            |
| `layout`    | `"joined" \| "plain" \| "cards"`   | `"joined"`                   | `joined` puts the figures in one framed strip with a hairline between them. `cards` makes a card of each. |
| `columns`   | `1` to `6`                         | the number of items, up to 4 | How many columns when there is room.                                                                      |
| `align`     | `"start" \| "center"`              | `"center"`                   | Where the text sits in each cell.                                                                         |
| `size`      | `Size`                             | `"md"`                       | Size of the figures and the space around them.                                                            |
| `loading`   | `boolean`                          | `false`                      | Shows placeholders in place of the figures.                                                               |
| `locale`    | `string`                           | —                            | Locale for writing `trend`. The browser's by default.                                                     |
| `tone`      | `Tone`                             | `"neutral"`                  | Colour of the figures.                                                                                    |
| `elevation` | `"flat" \| "raised" \| "floating"` | `"flat"`                     | How far the card seems to be above the page.                                                              |

A figure is `{ value, label, id?, description?, icon?, trend?, lowerIsBetter?, chart?, tone? }`.

`className`, `classNames`, `style`, `ref` and native attributes reach the root.

## Design notes

Provenance is in `docs/references.md`.

## CSS contract

```
.uir-stat-group                data-layout, data-columns, data-align, data-size, data-tone
.uir-stat-group__list
.uir-stat-group__item          data-tone
.uir-stat-group__value
.uir-stat-group__label
.uir-stat-group__hint
.uir-stat-group__description
.uir-stat-group__icon
.uir-stat-group__trend
.uir-stat-group__chart
```

Variables (read, never declared): `--uir-stat-group-divider`, `--uir-stat-group-pad-block`, `--uir-stat-group-pad-inline`, `--uir-stat-group-value-color`, `--uir-stat-group-value-size`.

## Accessibility

- The figures are a `<dl>`. Each label comes before its figure in the source, so it is read as "projects, 12", and CSS shows the figure first.
- Icons are `aria-hidden`. Put anything they say in the label.
