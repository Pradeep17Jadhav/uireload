# SearchField

A search input with a clear button, a keyboard shortcut, a delay for searching while typing, and a loading state.

```tsx
<SearchField
  placeholder="Search orders"
  searchDelay={300}
  loading={isFetching}
  onSearch={setQuery}
  shortcut="/"
/>
```

## Usage

- `onValueChange` reports every key. `onSearch` is for the search itself: on Enter, on the button, on clearing, and with `searchDelay` when typing pauses.
- `submitButton` shows a button at the end: `true` for the icon, or your own text.
- `shortcut` focuses the field from anywhere on the page. `mod` is Command on a Mac and Ctrl elsewhere, and `ctrl`, `meta`, `shift` and `alt` are themselves. A single key does nothing while someone is typing in another field.
- `loading` turns the icon into a spinner and is announced.
- `endAction` holds a control of your own, such as a filter button.
- To offer results as the user types, use `Combobox`. For a search with a row of categories, use `FilterBar`.

## Props

| Prop            | Type                               | Default     | Notes                                                                                                                                                                   |
| --------------- | ---------------------------------- | ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `value`         | `string`                           | —           | The search text, when controlled.                                                                                                                                       |
| `defaultValue`  | `string`                           | —           | The search text to start with, when uncontrolled.                                                                                                                       |
| `onValueChange` | `((value: string) => void)`        | —           | Called with the text on every change.                                                                                                                                   |
| `onSearch`      | `((value: string) => void)`        | —           | Called with the text when the user asks for results: on Enter, on the search button, when the field is cleared, and after `searchDelay`.                                |
| `searchDelay`   | `number`                           | —           | Milliseconds after the last keystroke before `onSearch` runs by itself. Off when left out.                                                                              |
| `onClear`       | `(() => void)`                     | —           | Called after the clear button or Escape empties the field.                                                                                                              |
| `clearable`     | `boolean`                          | `true`      | Shows a clear button while there is text. Escape clears too.                                                                                                            |
| `loading`       | `boolean`                          | `false`     | Shows a spinner in place of the search icon and says that results are loading.                                                                                          |
| `icon`          | `ReactNode`                        | —           | Replaces the search icon. `false` for none.                                                                                                                             |
| `submitButton`  | `ReactNode`                        | `false`     | Shows a search button. `true` for an icon, or the text to put on it.                                                                                                    |
| `shortcut`      | `string`                           | —           | A key that moves the focus here from anywhere on the page, such as `"/"` or `"mod+k"`, where `mod` is Command on a Mac and Control elsewhere. Shown in the empty field. |
| `endAction`     | `ReactNode`                        | —           | Extra controls at the end of the field, such as a filter `IconButton`.                                                                                                  |
| `label`         | `ReactNode`                        | —           | Visible label. Without one the field is named "Search".                                                                                                                 |
| `floatingLabel` | `boolean`                          | `false`     | The label rests in the box and moves up onto the edge, as in an outlined `Textbox`.                                                                                     |
| `helperText`    | `ReactNode`                        | —           | Help or error text under the field.                                                                                                                                     |
| `invalid`       | `boolean`                          | `false`     | Marks the field as having a problem.                                                                                                                                    |
| `status`        | `"warning" \| "success" \| "info"` | —           | Something to say about the value that is not an error. Put the reason in `helperText`. `invalid` goes before it.                                                        |
| `shape`         | `"rounded" \| "pill"`              | `"rounded"` | Corner style of the field.                                                                                                                                              |
| `variant`       | `"outline" \| "soft"`              | `"outline"` | `outline` has a border and `soft` a tinted surface. `filled` is the older name of `soft`.                                                                               |
| `tone`          | `Tone`                             | `"primary"` | Colour of the focus ring and the search button.                                                                                                                         |
| `size`          | `Size`                             | `"md"`      | Size of the field.                                                                                                                                                      |
| `fullWidth`     | `boolean`                          | `false`     | Fills the width of the container.                                                                                                                                       |
| `messages`      | `Messages`                         | —           | Replaces the built-in strings, by key.                                                                                                                                  |

`className` and `style` go to the root. `ref` and native attributes reach the input. `classNames` takes a class for each inner part.

## Design notes

Provenance is in `docs/references.md`.

- The box, the label and the helper text are the `Textbox`'s. Its variables work here too.

## CSS contract

```
.uir-search-field            data-shape, data-fill, data-loading, data-submit
.uir-search-field__control
.uir-search-field__input
.uir-search-field__icon
.uir-search-field__actions
.uir-search-field__clear
.uir-search-field__shortcut
.uir-search-field__submit
```

Variables (read, never declared): `--uir-search-field-fill`, `--uir-search-field-radius`, `--uir-search-field-submit-fill`, `--uir-search-field-submit-text`.

## Keyboard

- `Enter` searches at once, without waiting for `searchDelay`.
- `Escape` clears the text. In an empty field it is left alone, so that it still closes a dialog.
- The `shortcut` key moves the focus here and selects the text.

## On phones and tablets

- The field and its buttons are larger on a touch screen, and the key hint is hidden.

## Accessibility

- It is an `input` of type `search`. Its name is `label`, or "Search" when there is none.
- The shortcut is in `aria-keyshortcuts`, and the visible hint is hidden from screen readers.
- Clearing moves the focus back to the input, because the clear button disappears.
- Announce the number of results yourself, in a `role="status"` region.
