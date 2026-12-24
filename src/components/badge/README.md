# Badge

A small count, word or dot, on its own or on the corner of something else.

```tsx
<Badge content={unread} label={`${unread} unread notifications`}>
  <IconButton aria-label="Notifications">
    <NotificationsOutlined />
  </IconButton>
</Badge>
```

## Usage

- With `children` it sits on their corner. Without them it is a mark in the text, such as a "New" beside a heading.
- A number above `max` is written as "99+". `0` is hidden unless `showZero` is set.
- `dot` drops the text, for "there is something new" when the number does not matter. `pulse` draws attention to a live state.
- `label` is what a screen reader hears in place of the bare number or dot: "3 unread notifications".
- Use `overlap="circular"` over an avatar or a round button, so that the mark meets the edge.
- For something to press, remove or filter by, use `Chip`.
- `shape` is `pill`, `rounded` or `square`. Keep one shape for all badges of an app.

## Props

| Prop        | Type                             | Default         | Notes                                                                                             |
| ----------- | -------------------------------- | --------------- | ------------------------------------------------------------------------------------------------- |
| `children`  | `ReactNode`                      | —               | What the badge sits on, such as an `IconButton` or `Avatar`. Leave it out for a badge on its own. |
| `content`   | `ReactNode`                      | —               | The count or short text. A number above `max` is cut, and `0` is hidden unless `showZero` is set. |
| `dot`       | `boolean`                        | `false`         | Shows a dot in place of `content`, for "something is new" with no number.                         |
| `max`       | `number`                         | `99`            | Highest number shown; a larger one reads as "99+".                                                |
| `showZero`  | `boolean`                        | `false`         | Shows the badge when `content` is `0`.                                                            |
| `hidden`    | `boolean`                        | `false`         | Hides the badge and keeps the content.                                                            |
| `tone`      | `Tone`                           | `"danger"`      | Colour of the badge.                                                                              |
| `variant`   | `"outline" \| "soft" \| "solid"` | `"solid"`       | How strongly the badge is painted.                                                                |
| `size`      | `Size`                           | `"md"`          | Size of the badge.                                                                                |
| `shape`     | `Shape`                          | `"pill"`        | Corners of the badge and of the dot.                                                              |
| `placement` | `BadgePlacement`                 | `"top-end"`     | Corner of the content that the badge sits on.                                                     |
| `overlap`   | `"rectangular" \| "circular"`    | `"rectangular"` | Shape of the content. `circular` moves the badge in, so that it touches a round edge.             |
| `ring`      | `boolean`                        | `true`          | Draws a ring in the page colour around the badge, to separate it from the content.                |
| `pulse`     | `boolean`                        | `false`         | Sends out a slow pulse, for something live. Stops under reduced motion.                           |
| `label`     | `string`                         | —               | What the badge means, such as "3 unread messages". Read out in place of `content`.                |
| `slotProps` | `PartSlotProps<BadgePart>`       | —               | Extra props per inner part.                                                                       |

`className`, `style`, `ref` and native attributes reach the root. `classNames` takes a class for each inner part, and `slotProps` its attributes.

## Design notes

Provenance is in `docs/references.md`.

- The tone is on the mark and not on the root, so that it does not recolour what it sits on.
- The ring round the mark is painted in `--uir-background`. On another surface, set `--uir-badge-ring` to its colour, or `ring={false}`.

## CSS contract

```
.uir-badge        data-standalone, data-placement, data-overlap
.uir-badge__mark  data-tone, data-variant, data-size, data-dot, data-ring, data-pulse, data-shape
```

Variables (read, never declared): `--uir-badge-fill`, `--uir-badge-offset-block`, `--uir-badge-offset-inline`, `--uir-badge-radius`, `--uir-badge-ring`, `--uir-badge-size`, `--uir-badge-text`.

## Keyboard

- None of its own. What it sits on keeps its keyboard behaviour.

## Accessibility

- The mark is text, and is read after what it sits on.
- With `label`, the label is read and the visible number is not, so nothing is said twice.
- A dot without a `label` says nothing to a screen reader. Give it one unless the same fact is written nearby.
- A change is not announced by itself. Put the count in a `role="status"` region if it must be.
