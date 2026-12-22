# EmptyState

What to show where there is nothing yet: what is missing, why, and a way on.

A secondary component, built on `Avatar` and `Text`.

```tsx
<EmptyState
  icon={<InboxOutlined />}
  title="No invoices yet"
  description="Invoices you send will show up here."
  actions={<Button variant="solid">New invoice</Button>}
/>
```

## Usage

- Say what is missing in `title` and what to do about it in `description`. One action is enough most of the time.
- `icon` sits in a tinted square. `media` takes a picture of your own in its place.
- `children` go between the text and the actions, for suggestions or a short list.
- Set `announce` when it replaces results while someone is on the page, such as after a search.
- `layout="inline"` puts the icon beside the text, for a short panel.
- For something that went wrong while there is still content to show, use `Alert`.

## Props

| Prop          | Type                             | Default     | Notes                                                                                 |
| ------------- | -------------------------------- | ----------- | ------------------------------------------------------------------------------------- |
| `title`       | `ReactNode`                      | —           | What is missing, in a few words: "No invoices yet".                                   |
| `description` | `ReactNode`                      | —           | Why it is empty and what to do about it.                                              |
| `icon`        | `ReactNode`                      | —           | An icon above the title, drawn in a tinted tile. Decorative.                          |
| `media`       | `ReactNode`                      | —           | An illustration above the title, in place of `icon`.                                  |
| `actions`     | `ReactNode`                      | —           | The way out, usually one `Button`.                                                    |
| `children`    | `ReactNode`                      | —           | Extra content between the description and the actions, such as a list of suggestions. |
| `variant`     | `"ghost" \| "outline" \| "soft"` | `"ghost"`   | `ghost` sits on the page, `outline` has a dashed frame and `soft` a filled one.       |
| `tone`        | `Tone`                           | `"neutral"` | Colour of the icon tile.                                                              |
| `size`        | `Size`                           | `"md"`      | Size of the text and the space around it.                                             |
| `align`       | `"start" \| "center"`            | `"center"`  | Where the content lines up.                                                           |
| `layout`      | `"stacked" \| "inline"`          | `"stacked"` | `inline` puts the icon beside the text when there is room, for a short panel.         |
| `titleAs`     | `ElementType`                    | `"h3"`      | Element of the title. Pick the heading rank the page needs.                           |
| `announce`    | `boolean`                        | `false`     | Reads the state out when it appears, for results that turned out empty.               |

`className`, `style`, `ref` and native attributes reach the root. `classNames` takes a class for each inner part.

## Design notes

Provenance is in `docs/references.md`.

## CSS contract

```
.uir-empty-state               data-variant, data-size, data-align, data-layout
.uir-empty-state__media
.uir-empty-state__icon
.uir-empty-state__copy
.uir-empty-state__title
.uir-empty-state__description
.uir-empty-state__content
.uir-empty-state__actions
```

Variables (read, never declared): `--uir-empty-state-border`, `--uir-empty-state-fill`, `--uir-empty-state-icon-size`, `--uir-empty-state-measure`, `--uir-empty-state-pad`, `--uir-empty-state-radius`.

## Keyboard

- None of its own. The controls in `actions` keep theirs.

## Accessibility

- The title is a heading. Set `titleAs` to the rank the page needs, or `"p"` for none.
- The icon is decoration and is hidden from screen readers. Give a picture in `media` an `alt`.
- With `announce` it is a `status` region.
