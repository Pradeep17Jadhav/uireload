# LoadingOverlay

Covers a card, a table or the whole page while it loads, and keeps people from using it.

```tsx
<LoadingOverlay loading={isFetching} label="Loading the report" delay={200}>
  <Report />
</LoadingOverlay>
```

## Usage

- Put what is loaded inside it. It keeps its place, so nothing jumps.
- `delay` holds it back for quick work, and `minDuration` keeps it from flashing once it shows.
- `backdrop` is what happens to the content: `fade`, `blur`, `dim` or `hide`.
- `progress` shows how far it is, from 0 to 100.
- `fullPage` covers everything. Give it `onCancel` where the work can be stopped.
- For content that is not there yet use `Skeleton`, for one button its own `loading`.

## Props

| Prop          | Type                                  | Default     | Notes                                                                                                               |
| ------------- | ------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------- |
| `loading`     | `boolean`                             | `true`      | Covers the content.                                                                                                 |
| `children`    | `ReactNode`                           | —           | What is covered.                                                                                                    |
| `fullPage`    | `boolean`                             | `false`     | Covers the whole page. The page behind it does not scroll and cannot be used.                                       |
| `label`       | `ReactNode`                           | —           | What it says. "Loading" by default, for screen readers only.                                                        |
| `description` | `ReactNode`                           | —           | A second line, such as how long it will take.                                                                       |
| `indicator`   | `ReactNode`                           | `"spinner"` | What turns: `"spinner"`, `"dots"`, `"bar"`, or an element of your own.                                              |
| `progress`    | `number`                              | —           | How far it is, from 0 to 100.                                                                                       |
| `backdrop`    | `"fade" \| "blur" \| "dim" \| "hide"` | `"fade"`    | What is done to the content behind it: `fade` makes it pale, `blur` out of focus, `dim` dark, and `hide` covers it. |
| `panel`       | `boolean`                             | `false`     | Puts the indicator and the text on a small card.                                                                    |
| `position`    | `"start" \| "center"`                 | `"center"`  | Where the indicator is. It stays in view while a long content scrolls.                                              |
| `delay`       | `number`                              | `0`         | Waits this long before it shows, in milliseconds, so that quick work does not flash.                                |
| `minDuration` | `number`                              | `0`         | Stays at least this long once it shows, in milliseconds, for the same reason.                                       |
| `onCancel`    | `(() => void)`                        | —           | Shows a button to stop, and calls this. Escape does it as well over a whole page.                                   |
| `cancelLabel` | `ReactNode`                           | —           | Text of that button. "Cancel" by default.                                                                           |
| `tone`        | `Tone`                                | `"primary"` | Colour, by meaning.                                                                                                 |
| `size`        | `Size`                                | `"md"`      | Size of the component.                                                                                              |
| `messages`    | `Messages`                            | —           | Replaces the built-in strings, for translation.                                                                     |
| `slotProps`   | `PartSlotProps<LoadingOverlayPart>`   | —           | Native attributes per inner part.                                                                                   |

`className`, `style`, `ref` and native attributes reach the root, which is around the content. `classNames` takes a class for each inner part, and `slotProps` its attributes.

## Design notes

Provenance is in `docs/references.md`.

- The content is `inert` while it is covered, so neither the mouse nor the keyboard reaches it.

## CSS contract

```
.uir-loading-overlay__dots
.uir-loading-overlay__cover         data-backdrop, data-bar, data-closing, data-full-page, data-position, data-size, data-tone
.uir-loading-overlay__panel         data-panel
.uir-loading-overlay__indicator
.uir-loading-overlay__label
.uir-loading-overlay__description
.uir-loading-overlay__cancel
.uir-loading-overlay                data-loading
.uir-loading-overlay__content       data-backdrop
```

Variables (read, never declared): `--uir-loading-overlay-blur`, `--uir-loading-overlay-fade`, `--uir-loading-overlay-fill`, `--uir-loading-overlay-panel`, `--uir-loading-overlay-radius`.

## Keyboard

- What is covered is no tab stop.
- With `fullPage`, `Tab` stays inside, and `Escape` cancels when there is an `onCancel`.

## Accessibility

- The root is `aria-busy`, and the label is read out when it starts.
- The focus goes back to where it was when it is done, unless it went on meanwhile.
