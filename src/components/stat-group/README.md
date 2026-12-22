# StatGroup

A strip of short figures, each with a label: four numbers under a hero, or the totals above a table.

A secondary component: built on `Tile`.

```tsx
<StatGroup
  items={[
    { value: "18", label: "built-in tools" },
    { value: "0", label: "accounts required" },
    { value: "100%", label: "on your computer" },
  ]}
/>
```

## Usage

- `items` is the figures in reading order. Each has a `value` and a `label`, and can have a `description`, a decorative `icon` and an `id`.
- `layout` is `joined` (the default), one frame with a hairline between cells, or `plain`, with no frame, for a strip inside another surface.
- `columns` defaults to the number of items, up to 4. The strip measures its own width, so it also falls back to two columns in a narrow sidebar on a wide screen. An odd last figure then takes a whole row.
- `tone` colours the figures. The default, `neutral`, is the text colour.
- For one headline figure with others behind it, use `MetricPanel`.

## Props

| Prop      | Type                       | Default                      | Notes                                                                       |
| --------- | -------------------------- | ---------------------------- | --------------------------------------------------------------------------- |
| `items`   | `readonly StatGroupItem[]` | required                     | The figures, in reading order.                                              |
| `layout`  | `"joined" \| "plain"`      | `"joined"`                   | `joined` puts the figures in one framed strip with a hairline between them. |
| `columns` | `1 \| 2 \| 3 \| 4`         | the number of items, up to 4 | How many columns when there is room.                                        |
| `align`   | `"start" \| "center"`      | `"center"`                   | Where the text sits in each cell.                                           |
| `size`    | `Size`                     | `"md"`                       | Size of the figures and the space around them.                              |
| `tone`    | `Tone`                     | `"neutral"`                  | Colour of the figures.                                                      |

`className`, `classNames`, `style`, `ref` and native attributes reach the root.

## Design notes

Provenance is in `docs/references.md`.

## CSS contract

```
.uir-stat-group                data-layout, data-columns, data-align, data-size, data-tone
.uir-stat-group__list
.uir-stat-group__item
.uir-stat-group__value
.uir-stat-group__label
.uir-stat-group__description
.uir-stat-group__icon
```

Variables (read, never declared): `--uir-stat-group-divider`, `--uir-stat-group-pad-block`, `--uir-stat-group-pad-inline`, `--uir-stat-group-value-color`, `--uir-stat-group-value-size`.

## Accessibility

- The figures are a `<dl>`. Each label comes before its figure in the source, so it is read as "built-in tools, 18", and CSS shows the figure first.
- Icons are `aria-hidden`. Put anything they say in the label.
