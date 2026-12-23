# CopyButton

A button that copies a text and shows for a moment that it did.

A secondary component, built on `Button` and `IconButton`.

```tsx
<CopyButton display="field" label="Copy link" value="https://example.com/r/8f2k" />
```

## Usage

- `display` is `icon` to stand beside a text, `button` with words, or `field` to show the text itself.
- Give `value` a function when the text has to be fetched. The button is busy until it is there.
- `onCopied` and `onCopyError` tell you how it went.
- For copying without a button, use the `useClipboard` hook.

## Props

| Prop          | Type                                          | Default     | Notes                                                                                          |
| ------------- | --------------------------------------------- | ----------- | ---------------------------------------------------------------------------------------------- |
| `value`       | `string \| (() => string \| Promise<string>)` | —           | The text to copy, or a function that gives it when the button is pressed. It may take a while. |
| `display`     | `CopyButtonDisplay`                           | `"icon"`    | What it looks like.                                                                            |
| `label`       | `string`                                      | —           | The word on the button, and its name when only the icon shows. "Copy" by default.              |
| `copiedLabel` | `string`                                      | —           | What it says once the text is copied. "Copied" by default.                                     |
| `children`    | `ReactNode`                                   | —           | What `field` shows, when that is not the text it copies: a short form of a long link.          |
| `timeout`     | `number`                                      | `2000`      | How long it says that it copied, in milliseconds.                                              |
| `onCopied`    | `((text: string) => void)`                    | —           | Called with the text once it is copied.                                                        |
| `onCopyError` | `((error: unknown) => void)`                  | —           | Called when the browser did not copy, or `value` failed.                                       |
| `variant`     | `Variant`                                     | `"ghost"`   | How much weight it has.                                                                        |
| `tone`        | `Tone`                                        | `"neutral"` | Colour, by meaning.                                                                            |
| `size`        | `Size`                                        | `"md"`      | Size of the component.                                                                         |
| `fullWidth`   | `boolean`                                     | `false`     | Fills the width there is, with `field` and `button`.                                           |
| `disabled`    | `boolean`                                     | `false`     | Cannot be used, and is not sent with a form.                                                   |
| `messages`    | `Messages`                                    | —           | Replaces the built-in strings, for translation.                                                |

`ref` and native attributes reach the button. `className` and `style` go to the root. `classNames` takes a class for each inner part.

## Design notes

Provenance is in `docs/references.md`.

- The browser only lets a page copy after a press, and on `https` or `localhost`.
- It keeps its width while it says "Copied", so nothing beside it moves.

## CSS contract

```
.uir-copy-button__icon
.uir-copy-button          data-copied, data-shown
.uir-copy-button__words
.uir-copy-button__room
.uir-copy-button__field   data-disabled, data-full-width, data-size
.uir-copy-button__text
.uir-copy-button__check
.uir-copy-button__copy
```

Variables (read, never declared): `--uir-copy-button-border`, `--uir-copy-button-fill`, `--uir-copy-button-font`, `--uir-copy-button-radius`.

## Keyboard

- `Enter` and `Space` copy.

## Accessibility

- "Copied" is read out, and so is a failure.
- The icon alone still has a name, which `label` changes.
