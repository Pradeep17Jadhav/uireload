# Callout

A note set apart from the text around it: a tip, a warning, something to know first.

A secondary component, built on `Text`.

```tsx
<Callout tone="warning" title="Back up first">
  The import replaces every invoice from this month.
</Callout>
```

## Usage

- `tone` sets the colour and the icon. `neutral` has no icon.
- `icon` replaces the icon, and `null` leaves it out.
- `variant="line"` is a bar at the start with no box, for the middle of an article.
- `actions` hold links or buttons under the text.
- For something that has just happened, use `Alert`, because it is read out by itself.

## Props

| Prop       | Type                            | Default  | Notes                                                                           |
| ---------- | ------------------------------- | -------- | ------------------------------------------------------------------------------- |
| `children` | `ReactNode`                     | —        | What it says.                                                                   |
| `title`    | `ReactNode`                     | —        | A short heading: "Before you start".                                            |
| `icon`     | `ReactNode`                     | —        | Its icon. Each tone has one of its own, except `neutral`. `null` leaves it out. |
| `tone`     | `Tone`                          | `"info"` | Colour, and which icon it gets.                                                 |
| `variant`  | `"soft" \| "outline" \| "line"` | `"soft"` | `line` is a bar at the start with no box, for the middle of an article.         |
| `size`     | `Size`                          | `"md"`   | Text size and space.                                                            |
| `actions`  | `ReactNode`                     | —        | Links or buttons under the text.                                                |
| `titleAs`  | `ElementType`                   | `"div"`  | Element of the title. Pick a heading rank if it belongs to the page's outline.  |

`className`, `style`, `ref` and native attributes reach the root. `classNames` takes a class for each inner part.

## Design notes

Provenance is in `docs/references.md`.

## CSS contract

```
.uir-callout           data-tone, data-variant, data-size
.uir-callout__glyph
.uir-callout__icon
.uir-callout__copy
.uir-callout__title
.uir-callout__body
.uir-callout__actions
```

Variables (read, never declared): `--uir-callout-border`, `--uir-callout-fill`, `--uir-callout-icon`, `--uir-callout-pad`, `--uir-callout-radius`, `--uir-callout-text`.

## Keyboard

- None of its own.

## Accessibility

- It is a `note`, named by its title. It is part of the page and read where it stands.
- The icon is hidden from screen readers. Say in the title or the text that it is a warning.
- The title is not a heading. Set `titleAs` if it belongs to the page's outline.
