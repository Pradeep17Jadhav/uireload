# AvatarGroup

A row of overlapping avatars that ends in "+3".

```tsx
<AvatarGroup label="Reviewers" max={3}>
  <Avatar alt="Asha Rao" initials="AR" />
  <Avatar alt="Ben Cole" initials="BC" />
  <Avatar alt="Chen Wu" initials="CW" />
  <Avatar alt="Dina Roy" initials="DR" />
</AvatarGroup>
```

## Usage

- `max` is how many avatars are drawn. The rest are counted at the end.
- `total` is for a long list of which only the first few were loaded: the count is worked out from it.
- `size` and `variant` reach every avatar that does not set its own.
- `onMoreClick` makes the count a button, for a dialog or a popover with everyone in it.
- `renderMore` draws the count your own way.
- When the names have to be read, use a `List`.

## Props

| Prop          | Type                                       | Default      | Notes                                                                                           |
| ------------- | ------------------------------------------ | ------------ | ----------------------------------------------------------------------------------------------- |
| `children`    | `ReactNode`                                | —            | The avatars. Give each one an `alt`, which is the person's name.                                |
| `label`       | `string`                                   | —            | Who they are together: "Reviewers". The group's accessible name.                                |
| `max`         | `number`                                   | —            | The most avatars to draw. The rest are counted in a "+3" at the end. All of them when left out. |
| `total`       | `number`                                   | —            | How many people there are, when `children` holds only the first of them.                        |
| `size`        | `AvatarSize \| number \| (string & {})`    | `"md"`       | Size of every avatar that does not set its own.                                                 |
| `variant`     | `AvatarShape`                              | `"circular"` | Shape of every avatar that does not set its own.                                                |
| `overlap`     | `"none" \| "loose" \| "normal" \| "tight"` | `"normal"`   | How much each avatar covers the one before it.                                                  |
| `stacking`    | `"first" \| "last"`                        | `"last"`     | Which avatar lies on top where two meet.                                                        |
| `onMoreClick` | `(() => void)`                             | —            | Makes the "+3" a button, for showing everyone.                                                  |
| `renderMore`  | `((count: number) => ReactNode)`           | —            | Draws the count your own way. It gets the number of people left out.                            |
| `messages`    | `Messages`                                 | —            | Replaces the built-in strings, for translation.                                                 |

`className`, `style`, `ref` and native attributes reach the root. `classNames` takes a class for each inner part.

## Design notes

Provenance is in `docs/references.md`.

- Each avatar has a ring in the colour of the page. On another surface, set `--uir-avatar-group-ring` to its colour.

## CSS contract

```
.uir-avatar-group        data-overlap, data-variant
.uir-avatar-group__item
.uir-avatar-group__more
```

Variables (read, never declared): `--uir-avatar-group-overlap`, `--uir-avatar-group-ring`.

## Keyboard

- With `onMoreClick`, the count is a tab stop, and `Enter` or `Space` presses it.

## Accessibility

- The root is a `group`. Give it a `label`, and each `Avatar` an `alt` with the person's name.
- The count is read as "3 more" and not as "+3".
