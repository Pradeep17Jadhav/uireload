# CheckList

Ticked lines that say what is included: a plan's contents, or the small print under a button.

A secondary component: built on `List` and `Text`.

```tsx
<CheckList items={["Unlimited projects", "10 team members", "Version history"]} />
```

## Usage

- `items` can be plain strings, or objects with `content` and an optional `description`, `icon` and `id`.
- `orientation="horizontal"` runs the items along one line that wraps.
- `columns` is the most to show when vertical, 1 by default. The list uses fewer when a line would get narrower than `--uir-check-list-item-min`.
- `icon` replaces the tick for every line, and an item's own `icon` for that line.
- This is text. For boxes a person can tick, use `Checkbox`.

## Props

| Prop          | Type                                   | Default      | Notes                                      |
| ------------- | -------------------------------------- | ------------ | ------------------------------------------ |
| `items`       | `readonly (string \| CheckListItem)[]` | required     | The lines, in reading order.               |
| `orientation` | `"vertical" \| "horizontal"`           | `"vertical"` | `vertical` is one line each, in `columns`. |
| `columns`     | `1 \| 2 \| 3`                          | `1`          | The most columns to show when vertical.    |
| `icon`        | `ReactNode`                            | a tick       | The icon for every line.                   |
| `size`        | `Size`                                 | `"md"`       | Text size.                                 |
| `tone`        | `Tone`                                 | `"success"`  | Colour of the icons.                       |

`className`, `classNames`, `style`, `ref` and native attributes reach the root.

## Design notes

Provenance is in `docs/references.md`.

## CSS contract

```
.uir-check-list                data-orientation, data-columns, data-size, data-tone
.uir-check-list__item
.uir-check-list__icon
.uir-check-list__copy
.uir-check-list__content
.uir-check-list__description
```

Variables (read, never declared): `--uir-check-list-gap`, `--uir-check-list-icon-color`, `--uir-check-list-item-min`.

## Accessibility

- A `<ul>`, so a screen reader says how many lines there are.
- The tick is `aria-hidden`. A line that is _not_ included must say so in words, not only with another icon.
