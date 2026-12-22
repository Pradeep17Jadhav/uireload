# ExpandableText

Text that is cut off after a few lines, with "Show more" to read the rest.

```tsx
<ExpandableText lines={2}>{review.text}</ExpandableText>
```

## Usage

- The button is there only when the text does not fit, and it is measured again when the width changes.
- `fade` fades the last line in place of the dots.
- `hideLess` takes the button away once everything is shown.
- `as="p"` makes the text a paragraph. By default it is a `div`, which can hold several.
- When the rest is on another page, use `Text` with `lines`. For content that is hidden as a whole, use `Collapse`.

## Props

| Prop               | Type                            | Default       | Notes                                                 |
| ------------------ | ------------------------------- | ------------- | ----------------------------------------------------- |
| `children`         | `ReactNode`                     | —             | The text. It may hold links and other inline content. |
| `lines`            | `number`                        | `3`           | How many lines are shown before it is cut off.        |
| `expanded`         | `boolean`                       | —             | Whether all of it is shown, when you control it.      |
| `defaultExpanded`  | `boolean`                       | `false`       | Whether it starts with all of it shown.               |
| `onExpandedChange` | `((expanded: boolean) => void)` | —             | Called when it opens or closes.                       |
| `moreLabel`        | `ReactNode`                     | `"Show more"` | Text of the button that shows the rest.               |
| `lessLabel`        | `ReactNode`                     | `"Show less"` | Text of the button that hides it again.               |
| `hideLess`         | `boolean`                       | `false`       | Leaves out the button once everything is shown.       |
| `fade`             | `boolean`                       | `false`       | Fades the last line instead of ending it with dots.   |
| `as`               | `ElementType`                   | `"div"`       | Element of the text. Use `"p"` for one paragraph.     |
| `messages`         | `Messages`                      | —             | Replaces the built-in strings, for translation.       |

`className`, `style`, `ref` and native attributes reach the root. `classNames` takes a class for each inner part.

## Design notes

Provenance is in `docs/references.md`.

- When printed, all of the text is shown.

## CSS contract

```
.uir-expandable-text           data-expanded, data-fade
.uir-expandable-text__content
.uir-expandable-text__toggle
```

Variables (read, never declared): `--uir-expandable-text-lines`, `--uir-expandable-text-toggle`.

## Keyboard

- `Tab` goes to the button, and `Enter` or `Space` presses it.
- Moving the focus to a link in the hidden part shows all of the text.

## Accessibility

- All of the text is in the page, so a screen reader and a search in the page find it.
- The button has `aria-expanded`.
- With `hideLess` the focus moves to the text when the button goes.
