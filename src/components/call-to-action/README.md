# CallToAction

The band that asks for the next step.

A secondary component: built on `Tile` and `SectionHeader`.

```tsx
<CallToAction
  title="Plan your next project with us"
  description="Start with an example, and replace it with your own tasks."
  actions={
    <Button variant="solid" tone="primary">
      Get started
    </Button>
  }
  footnote="Free for small teams"
/>
```

## Usage

- `title` is required. `eyebrow`, `description`, `actions` and `footnote` leave no element behind when they are empty.
- `layout` is `stacked` (the default), centred, or `split`, with the actions at the end of the row from 600px up.
- `variant` is how much the band stands out: `ghost`, `outline`, `soft` (the default) or `solid`. On `solid`, use buttons that show against the fill, such as `variant="soft"`.
- One per page is usually enough.

## Props

| Prop          | Type                               | Default     | Notes                                                                     |
| ------------- | ---------------------------------- | ----------- | ------------------------------------------------------------------------- |
| `title`       | `ReactNode`                        | required    | The invitation, as a heading.                                             |
| `eyebrow`     | `ReactNode`                        | —           | A short line above the heading.                                           |
| `description` | `ReactNode`                        | —           | What the reader gets, in a sentence or two.                               |
| `actions`     | `ReactNode`                        | —           | The buttons.                                                              |
| `footnote`    | `ReactNode`                        | —           | Small print under the actions, such as "No card needed" or a `CheckList`. |
| `layout`      | `"stacked" \| "split"`             | `"stacked"` | `stacked` centres everything.                                             |
| `variant`     | `Variant`                          | `"soft"`    | How much the band stands out, from `ghost` (no surface) to `solid`.       |
| `tone`        | `Tone`                             | `"primary"` | Colour of the band.                                                       |
| `elevation`   | `"flat" \| "raised" \| "floating"` | `"flat"`    | How far the card seems to be above the page.                              |
| `size`        | `Size`                             | `"md"`      | Size of the text and the space around it.                                 |
| `titleAs`     | `ElementType`                      | `"h2"`      | The title's element.                                                      |

`className`, `classNames`, `style`, `ref` and native attributes reach the root.

## Design notes

Provenance is in `docs/references.md`.

## CSS contract

```
.uir-call-to-action             data-layout, data-variant, data-size, data-tone
.uir-call-to-action__body
.uir-call-to-action__header
.uir-call-to-action__footnote
```

Variables (read, never declared): `--uir-call-to-action-fill`, `--uir-call-to-action-pad-block`, `--uir-call-to-action-pad-inline`, `--uir-call-to-action-radius`.

## Accessibility

- A `<section>` named by its title, so it is a landmark. Pass `aria-label` or `aria-labelledby` to name it differently.
- The title is a heading, `h2` by default. Change the rank with `titleAs`.
- Text on each fill uses the tone's own contrast colour.
