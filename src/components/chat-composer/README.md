# ChatComposer

The field under a chat, which grows with the text, with buttons to attach, send and stop.

```tsx
<ChatComposer
  attachable
  suggestions={["Where is my order?", "I want to return something"]}
  responding={busy}
  onStop={stop}
  onSend={({ text, files }) => send(text, files)}
/>
```

## Usage

- `onSend` gets the text without the space around it, and the files. The field is emptied then. Return `false` to keep them.
- `Enter` sends, and `Shift` with `Enter` starts a line. For long texts turn that round with `sendOn="mod-enter"`.
- With `responding` and `onStop` the send button stops the answer. The next message can be written meanwhile.
- `attachable` takes files from a button, a drop and a paste. `accept`, `maxFiles` and `maxFileSize` turn others away with a reason, and `onFileReject` tells you.
- `suggestions` are ready answers. A press sends one and leaves what was typed. `suggestionAction="fill"` puts it in the field to change it first.
- `layout="stacked"` puts the buttons in a row under the text. `startActions` and `endActions` add your own, such as a `Select` of models.
- It fits in the `composer` of a `Chat`, and works anywhere else.

## Props

| Prop               | Type                                                   | Default     | Notes                                                                                                        |
| ------------------ | ------------------------------------------------------ | ----------- | ------------------------------------------------------------------------------------------------------------ |
| `onSend`           | `(draft: ChatDraft) => void \| boolean`                | —           | Called with the text and the files. Return `false` to keep them in the field.                                |
| `value`            | `string`                                               | —           | The text, when controlled.                                                                                   |
| `defaultValue`     | `string`                                               | —           | The text at first, when it is not controlled.                                                                |
| `onValueChange`    | `((value: string) => void)`                            | —           | Called with the new text.                                                                                    |
| `label`            | `string`                                               | —           | The field's accessible name. "Message" by default.                                                           |
| `sendOn`           | `"enter" \| "mod-enter"`                               | `"enter"`   | `enter` sends on Enter, and Shift with Enter starts a line. `mod-enter` sends on Ctrl or Command with Enter. |
| `responding`       | `boolean`                                              | `false`     | An answer is on its way. The send button stops it, by `onStop`.                                              |
| `onStop`           | `(() => void)`                                         | —           | Called by the stop button, and by Escape.                                                                    |
| `sending`          | `boolean`                                              | `false`     | The message is being sent. The send button is busy.                                                          |
| `attachable`       | `boolean`                                              | `false`     | Adds a button to attach files, which can also be dropped or pasted.                                          |
| `files`            | `readonly File[]`                                      | —           | The files, when controlled.                                                                                  |
| `onFilesChange`    | `((files: File[]) => void)`                            | —           | Called with the new files.                                                                                   |
| `accept`           | `string`                                               | —           | Kinds of file accepted, as in HTML: `"image/*,.pdf"`.                                                        |
| `maxFiles`         | `number`                                               | `10`        | Most files with one message.                                                                                 |
| `maxFileSize`      | `number`                                               | —           | Largest file accepted, in bytes.                                                                             |
| `onFileReject`     | `((file: File, reason: ChatFileRejectReason) => void)` | —           | Called with a file that was turned away, and why.                                                            |
| `suggestions`      | `readonly (string \| ChatSuggestion)[]`                | —           | Ready answers over the field. A press sends one.                                                             |
| `suggestionAction` | `"send" \| "fill"`                                     | `"send"`    | What a press on a suggestion does. `fill` puts it in the field to change it first.                           |
| `startActions`     | `ReactNode`                                            | —           | Buttons at the start, after the one for files.                                                               |
| `endActions`       | `ReactNode`                                            | —           | Buttons at the end, before send.                                                                             |
| `hint`             | `ReactNode`                                            | —           | A line under the field: "Answers can be wrong".                                                              |
| `layout`           | `"inline" \| "stacked"`                                | `"inline"`  | `inline` keeps the buttons beside the text, and `stacked` puts them in a row under it.                       |
| `variant`          | `"outline" \| "soft" \| "elevated"`                    | `"outline"` | What the box looks like.                                                                                     |
| `tone`             | `Tone`                                                 | `"primary"` | Colour of the send button and of the focus ring.                                                             |
| `size`             | `Size`                                                 | `"md"`      | Size of the component.                                                                                       |
| `minRows`          | `number`                                               | `1`         | Lines at first.                                                                                              |
| `maxRows`          | `number`                                               | `8`         | Most lines before the text scrolls.                                                                          |
| `maxLength`        | `number`                                               | —           | Most letters. A count shows near the end of them, and a longer text cannot be sent.                          |
| `disabled`         | `boolean`                                              | `false`     | Cannot be used.                                                                                              |
| `messages`         | `Messages`                                             | —           | Replaces the built-in strings, for translation.                                                              |

`className` and `style` reach the root. `ref` and native attributes reach the text field. `classNames` takes a class for each inner part, and `slotProps` its attributes.

## Design notes

Provenance is in `docs/references.md`.

- Checking a file here is a help to people. Check it again on your server.
- A text over `maxLength` is kept, because cutting what was pasted loses it. It cannot be sent.

## CSS contract

```
.uir-chat-composer__start
.uir-chat-composer__attach
.uir-chat-composer__end
.uir-chat-composer__counter       data-over
.uir-chat-composer__send          data-stop
.uir-chat-composer__glyphs
.uir-chat-composer                data-disabled, data-invalid, data-layout, data-over, data-size, data-tone, data-variant
.uir-chat-composer__suggestions
.uir-chat-composer__suggestion
.uir-chat-composer__box
.uir-chat-composer__files
.uir-chat-composer__file
.uir-chat-composer__preview
.uir-chat-composer__file-text
.uir-chat-composer__file-name
.uir-chat-composer__file-size
.uir-chat-composer__bar
.uir-chat-composer__field
.uir-chat-composer__drop
.uir-chat-composer__error
.uir-chat-composer__hint
.uir-chat-composer__input
.uir-chat-composer__stop-glyph
.uir-chat-composer__send-glyph
```

Variables (read, never declared): `--uir-chat-composer-border`, `--uir-chat-composer-fill`, `--uir-chat-composer-radius`.

## Keyboard

- `Enter` sends, or `Ctrl` or `Command` with `Enter`, by `sendOn`.
- `Shift` with `Enter` starts a new line.
- `Escape` stops an answer that is on its way.
- `Enter` that accepts a word of an input method does not send.

## Accessibility

- The field is named by `label`, "Message" by default. The hint, the count and the reason a file was turned away describe it.
- That reason is also read out at once.
- The button says "Send" or "Stop", by what it does.
- After sending, the field keeps the focus.
