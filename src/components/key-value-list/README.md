# KeyValueList

Lines of label and value, such as an order summary or the details of an account.

A secondary component, built on `Text`.

```tsx
<KeyValueList
  items={[
    { label: "Subtotal", value: "$120.00" },
    { label: "Discount", value: "-$20.00", tone: "success" },
  ]}
  total={{ label: "Total", value: "$100.00" }}
/>
```

## Usage

- `layout="between"` puts the values at the far end, for amounts. `columns` lines them up beside the labels, for details. `stacked` puts each under its label.
- `columns` puts two or three lines beside each other when there is room.
- `total` is a last line that stands out.
- `action` holds a small control after a value, such as a copy button.
- A value that is empty shows `emptyValue`, a dash.
- Format amounts and dates yourself and pass them as text.
- For many things with the same facts, use `DataTable`.

## Props

| Prop         | Type                                  | Default     | Notes                                                                                                                                                         |
| ------------ | ------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `items`      | `readonly KeyValueItem[]`             | —           | The lines, in order.                                                                                                                                          |
| `total`      | `KeyValueItem`                        | —           | A last line that stands out, such as the amount to pay.                                                                                                       |
| `layout`     | `"between" \| "columns" \| "stacked"` | `"between"` | `between` puts the values at the far end, for amounts. `columns` starts them all at the same place, for details. `stacked` puts each value under its label. * |
| `columns`    | `1 \| 2 \| 3`                         | `1`         | How many lines share a row when there is room. Suits `stacked`.                                                                                               |
| `dividers`   | `boolean`                             | `false`     | Draws a line between the items.                                                                                                                               |
| `size`       | `Size`                                | `"md"`      | Text size and space.                                                                                                                                          |
| `emptyValue` | `ReactNode`                           | `"–"`       | Shown for a value that is empty.                                                                                                                              |

`className`, `style`, `ref` and native attributes reach the root. `classNames` takes a class for each inner part.

## Design notes

Provenance is in `docs/references.md`.

- Digits have one width, so that amounts line up.

## CSS contract

```
.uir-key-value-list               data-layout, data-columns, data-dividers, data-size
.uir-key-value-list__item         data-tone, data-total
.uir-key-value-list__label
.uir-key-value-list__icon
.uir-key-value-list__description
.uir-key-value-list__value
.uir-key-value-list__action
```

Variables (read, never declared): `--uir-key-value-list-divider`, `--uir-key-value-list-gap`, `--uir-key-value-list-item-min`, `--uir-key-value-list-label`, `--uir-key-value-list-label-width`, `--uir-key-value-list-pad`, `--uir-key-value-list-value`.

## Keyboard

- None of its own. Controls in `action` keep theirs.

## Accessibility

- It is a `dl`, so a screen reader reads each value with its label.
- Name a control in `action` after its line: "Copy account number".
- `tone` colours the value. Say the same in the text, such as with a minus sign.
