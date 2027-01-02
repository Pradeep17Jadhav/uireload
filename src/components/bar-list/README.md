# BarList

Names with an amount, and a bar behind each one, to compare them.

A ready-made block, built on `List`, `Text`, `Link` and `Button`.

```tsx
<BarList
  label="Spending by category"
  items={[
    { id: "rent", label: "Rent", value: 1450 },
    { id: "food", label: "Food", value: 620 },
  ]}
  formatValue={(value) => `€${value}`}
  showShare
/>
```

## Usage

- The largest comes first. `order="none"` keeps your own order.
- `variant="below"` draws a thin line under each row. It suits rows with an `icon` or a `description`.
- `limit` shows the first ones, with a button for the rest.
- `showShare` writes each part of the whole. The whole is the sum of the amounts, or `total`.
- `href` on an item makes its name a link, with `target` and `rel`, and `onItemClick` makes the names buttons.
- For parts of one whole in a single line, use `BreakdownBar`.

## Props

| Prop            | Type                          | Default     | Notes                                                                                |
| --------------- | ----------------------------- | ----------- | ------------------------------------------------------------------------------------ |
| `items`         | `readonly BarListItem[]`      | —           | The bars.                                                                            |
| `label`         | `string`                      | —           | What is compared: "Spending by category". The accessible name of the list.           |
| `order`         | `"value" \| "none"`           | `"value"`   | `value` puts the largest first, and `none` keeps the order of `items`.               |
| `variant`       | `"behind" \| "below"`         | `"behind"`  | `behind` draws the bar under the text of its row, `below` as a thin line beneath it. |
| `max`           | `number`                      | —           | The amount that fills the whole width. The largest one by default.                   |
| `showShare`     | `boolean`                     | `false`     | Writes the share of the whole beside each amount.                                    |
| `total`         | `number`                      | —           | The whole, for the shares. The sum of the amounts by default.                        |
| `limit`         | `number`                      | —           | Shows this many, with a button for the rest.                                         |
| `formatValue`   | `((value: number) => string)` | —           | Writes an amount: `(value) => "€" + value`.                                          |
| `onItemClick`   | `((id: string) => void)`      | —           | Makes each name a button.                                                            |
| `linkComponent` | `ElementType`                 | `"a"`       | What renders a link: the link component of a router.                                 |
| `tone`          | `Tone`                        | `"primary"` | Colour of the bars.                                                                  |
| `size`          | `Size`                        | `"md"`      | Height of the rows.                                                                  |
| `empty`         | `ReactNode`                   | —           | Shown when there are no items.                                                       |
| `locale`        | `string`                      | —           | Locale for writing numbers. The browser's by default.                                |
| `messages`      | `Messages`                    | —           | Replaces the built-in strings, for translation.                                      |

`className`, `style`, `ref` and native attributes reach the root. `classNames` takes a class for each inner part.

## Design notes

Provenance is in `docs/references.md`.

- The longest bar fills the width, unless `max` says otherwise.

## CSS contract

```
.uir-bar-list                data-size, data-variant
.uir-bar-list__list
.uir-bar-list__link
.uir-bar-list__item          data-clickable, data-tone
.uir-bar-list__track
.uir-bar-list__bar
.uir-bar-list__icon
.uir-bar-list__copy
.uir-bar-list__label
.uir-bar-list__description
.uir-bar-list__value
.uir-bar-list__share
.uir-bar-list__detail
.uir-bar-list__more
```

Variables (read, never declared): `--uir-bar-list-color`, `--uir-bar-list-gap`, `--uir-bar-list-radius`, `--uir-bar-list-track`.

## Keyboard

- `Tab` reaches the names that are links or buttons, and the button for the rest.

## Search engines

- `target` and `rel` on an item reach its link.

## Accessibility

- It is a list with the name in `label`. Each amount is text, and the bars are hidden from assistive technology.
