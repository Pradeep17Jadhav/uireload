# SectionHeader

The eyebrow, heading, description and actions that open a section.

A secondary component: built on `Text`.

```tsx
<section aria-labelledby="orders">
  <SectionHeader
    titleId="orders"
    layout="split"
    title="Recent orders"
    description="Everything from the last 30 days."
    actions={<Button size="sm">View all</Button>}
  />
</section>
```

## Usage

- `title` is required. `eyebrow`, `description` and `actions` leave no element behind when they are empty.
- `titleAs` is the heading's element, `h2` by default. Pick the rank from the page outline and the look from `size`: the two are separate on purpose.
- `size` is `sm`, `md` or `lg`. `lg` grows with the screen and suits the top of a marketing page.
- `layout="split"` puts the actions at the end of the row from 600px up, and under the text below that. It is always start-aligned.
- `titleId` puts an `id` on the heading, for a section's `aria-labelledby`.

## Props

| Prop          | Type                   | Default     | Notes                                                                    |
| ------------- | ---------------------- | ----------- | ------------------------------------------------------------------------ |
| `title`       | `ReactNode`            | required    | The heading.                                                             |
| `eyebrow`     | `ReactNode`            | —           | A short line above the heading that names the section's topic.           |
| `description` | `ReactNode`            | —           | A sentence or two under the heading.                                     |
| `actions`     | `ReactNode`            | —           | Buttons or links that belong to the section.                             |
| `titleAs`     | `ElementType`          | `"h2"`      | The heading's element.                                                   |
| `titleId`     | `string`               | —           | An `id` for the heading, so a section can point `aria-labelledby` at it. |
| `size`        | `Size`                 | `"md"`      | How large the heading is.                                                |
| `align`       | `"start" \| "center"`  | `"start"`   | Text alignment.                                                          |
| `layout`      | `"stacked" \| "split"` | `"stacked"` | `stacked` puts the actions under the text.                               |
| `tone`        | `Tone`                 | `"primary"` | Colour of the eyebrow.                                                   |

`className`, `classNames`, `style`, `ref` and native attributes reach the root.

## Design notes

Provenance is in `docs/references.md`.

## CSS contract

```
.uir-section-header                data-size, data-align, data-layout, data-tone
.uir-section-header__copy
.uir-section-header__eyebrow
.uir-section-header__title
.uir-section-header__description
.uir-section-header__actions
```

Variables (read, never declared): `--uir-section-header-eyebrow`, `--uir-section-header-measure`, `--uir-section-header-title-size`.

## Accessibility

- The title is a real heading. The eyebrow is a paragraph, so it does not add a rank to the outline.
- The root is a `<div>` with no role. Wrap it in a `<section>` with `aria-labelledby` if the section should be a landmark.
