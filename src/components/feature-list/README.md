# FeatureList

A grid of points, each an icon, a title and a description.

A secondary component: built on `List`, `Tile`, `Avatar` and `Text`.

```tsx
<FeatureList
  columns={3}
  items={[
    { icon: <LockOutlined />, title: "Access by role", description: "Choose who can edit." },
    { icon: <BoltOutlined />, title: "Quick to open", description: "At any size." },
  ]}
/>
```

## Usage

- `items` is the points in reading order: a `title`, and an optional `description`, `icon` and `id`.
- `layout` is `inline` (the default), with the icon beside the text and no frame, or `card`, with each point in its own tile. Tiles in a row match in height.
- `columns` is the most to show, 2 by default. The list uses fewer when an item would get narrower than `--uir-feature-list-item-min`. It follows its own width, not the screen's.
- The items are not links. For points that lead somewhere, use a grid of `ActionCard`.

## Props

| Prop        | Type                               | Default     | Notes                                                              |
| ----------- | ---------------------------------- | ----------- | ------------------------------------------------------------------ |
| `items`     | `readonly FeatureListItem[]`       | required    | The points, in reading order.                                      |
| `columns`   | `1 \| 2 \| 3 \| 4`                 | `2`         | The most columns to show.                                          |
| `layout`    | `"inline" \| "card"`               | `"inline"`  | `inline` puts the icon beside the text, with no frame.             |
| `tone`      | `Tone`                             | `"primary"` | Colour of the icons.                                               |
| `elevation` | `"flat" \| "raised" \| "floating"` | `"flat"`    | How far the card seems to be above the page. With `layout="card"`. |
| `titleAs`   | `ElementType`                      | `"h3"`      | The titles' element.                                               |

`className`, `classNames`, `style`, `ref` and native attributes reach the root.

## Design notes

Provenance is in `docs/references.md`.

## CSS contract

```
.uir-feature-list                data-columns, data-layout, data-tone
.uir-feature-list__item
.uir-feature-list__body
.uir-feature-list__icon
.uir-feature-list__copy
.uir-feature-list__title
.uir-feature-list__description
```

Variables (read, never declared): `--uir-feature-list-gap`, `--uir-feature-list-item-min`.

## Accessibility

- A `<ul>`, so a screen reader says how many points there are.
- Each title is a heading, `h3` by default. Change the rank with `titleAs`.
- Icons are `aria-hidden`.
