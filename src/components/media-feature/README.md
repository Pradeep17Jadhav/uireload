# MediaFeature

Features with a picture beside the text, from side to side.

A secondary component, built on `CheckList` and `Text`.

```tsx
<MediaFeature
  items={[
    {
      title: "See where the money goes",
      description: "Every payment is sorted for you.",
      points: ["By category", "By month"],
      media: <img src="/spending.png" alt="A chart of spending by category" />,
    },
  ]}
/>
```

## Usage

- `media` takes a picture, a video or a live example.
- `mediaSide` puts it on one side, or changes with each row.
- `points` are a `CheckList`, and `actions` hold a button or a link.
- In a narrow place the picture goes under its text.
- For many short points with an icon, use `FeatureList`.

## Props

| Prop        | Type                              | Default       | Notes                                                                              |
| ----------- | --------------------------------- | ------------- | ---------------------------------------------------------------------------------- |
| `items`     | `readonly MediaFeatureItem[]`     | —             | The features, one row each.                                                        |
| `mediaSide` | `"start" \| "end" \| "alternate"` | `"alternate"` | The side of the pictures. `alternate` starts at the end and changes with each row. |
| `align`     | `"start" \| "center"`             | `"center"`    | Where the text is against its picture.                                             |
| `size`      | `Size`                            | `"md"`        | Size of the text and the space between the rows.                                   |
| `titleAs`   | `ElementType`                     | `"h3"`        | Element of the titles.                                                             |

`className`, `style`, `ref` and native attributes reach the root. `classNames` takes a class for each inner part.

## Design notes

Provenance is in `docs/references.md`.

## CSS contract

```
.uir-media-feature               data-align, data-size
.uir-media-feature__row          data-media
.uir-media-feature__copy
.uir-media-feature__eyebrow
.uir-media-feature__title
.uir-media-feature__description
.uir-media-feature__points
.uir-media-feature__actions
.uir-media-feature__media
```

Variables (read, never declared): `--uir-media-feature-column-gap`, `--uir-media-feature-eyebrow`, `--uir-media-feature-gap`, `--uir-media-feature-radius`, `--uir-media-feature-title-size`.

## Keyboard

- None of its own.

## Accessibility

- The text comes first in the page, also when the picture is before it on the screen.
- Give a picture an `alt`, or an empty one if it only decorates.
- The titles are `h3`. Set `titleAs` to the rank the page needs.
