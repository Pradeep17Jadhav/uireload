# MentionField

A text field where typing `@` opens a list of people to mention.

```tsx
<MentionField
  label="Comment"
  options={people}
  value={text}
  onValueChange={(next, mentions) => {
    setText(next);
    setMentioned(mentions.map((mention) => mention.option.value));
  }}
/>
```

## Usage

- The value is plain text. `onValueChange` also gets the mentions that are in it, with the `value` of each, so store those to know who was meant.
- `options` is a list, or a function that asks a server. `searchDelay` waits for a pause in the typing.
- `triggers` opens a different list for each sign: people for `@`, topics for `#`.
- `known` holds people who are in the text from before and not in the list any more.
- `onSubmit` makes `Enter` send, as in a chat.

## Props

| Prop            | Type                                                                 | Default     | Notes                                                                                                    |
| --------------- | -------------------------------------------------------------------- | ----------- | -------------------------------------------------------------------------------------------------------- |
| `options`       | `MentionTrigger["options"]`                                          | —           | Who can be mentioned with `@`, or a function that finds them. `triggers` is for other signs.             |
| `triggers`      | `readonly MentionTrigger[]`                                          | —           | The signs that open a list, each with its options. Goes before `options`.                                |
| `known`         | `readonly MentionOption[]`                                           | —           | Options that are in the text from the start, when they are found by a function, so that they are marked. |
| `value`         | `string`                                                             | —           | The text, when controlled.                                                                               |
| `defaultValue`  | `string`                                                             | —           | The text it starts with, when uncontrolled.                                                              |
| `onValueChange` | `((value: string, mentions: Mention[]) => void)`                     | —           | Called with the text, and with every mention that is in it.                                              |
| `onMention`     | `((option: MentionOption, sign: string) => void)`                    | —           | Called when an option is picked from the list.                                                           |
| `onSubmit`      | `((value: string, mentions: Mention[]) => void)`                     | —           | Called with the text on Enter. Shift with Enter then starts a new line. For a chat.                      |
| `searchDelay`   | `number`                                                             | `200`       | How long to wait after the last letter before a function is asked again, in milliseconds.                |
| `highlight`     | `boolean`                                                            | `true`      | Marks the mentions in the text with a colour.                                                            |
| `deleteWhole`   | `boolean`                                                            | `true`      | Takes a whole mention away when Backspace is pressed right after it.                                     |
| `minRows`       | `number`                                                             | `3`         | The lines it has when it is empty.                                                                       |
| `maxRows`       | `number`                                                             | `10`        | The lines it grows to. After that it scrolls.                                                            |
| `renderOption`  | `((option: MentionOption, state: { active: boolean }) => ReactNode)` | —           | Draws an option in the list your way.                                                                    |
| `noOptionsText` | `ReactNode`                                                          | —           | Shown in the list when nothing fits. "No options" by default.                                            |
| `footer`        | `ReactNode`                                                          | —           | Something under the text, inside the frame: buttons to attach or send.                                   |
| `label`         | `ReactNode`                                                          | —           | Text above the field.                                                                                    |
| `floatingLabel` | `boolean`                                                            | `false`     | The label rests in the box and moves up onto the edge, as in an outlined `Textbox`.                      |
| `helperText`    | `ReactNode`                                                          | —           | Text under the field: a hint, or what is wrong.                                                          |
| `invalid`       | `boolean`                                                            | `false`     | The text is not accepted. Say why in `helperText`.                                                       |
| `status`        | `FieldStatus`                                                        | —           | Something to say about the text that is not an error. `invalid` goes before it.                          |
| `variant`       | `"outline" \| "soft"`                                                | `"outline"` | What the field looks like. `filled` is the older name of `soft`.                                         |
| `tone`          | `Tone`                                                               | `"primary"` | Colour of the mentions and the focus.                                                                    |
| `size`          | `Size`                                                               | `"md"`      | Size of the component.                                                                                   |
| `fullWidth`     | `boolean`                                                            | `false`     | Fills the width there is.                                                                                |
| `messages`      | `Messages`                                                           | —           | Replaces the built-in strings, for translation.                                                          |
| `slotProps`     | `PartSlotProps<MentionFieldPart>`                                    | —           | Native attributes per inner part.                                                                        |

`className` and `style` go to the root. `ref` and native attributes reach the `textarea`. `classNames` takes a class for each inner part, and `slotProps` its attributes.

## Design notes

Provenance is in `docs/references.md`.

- The names are coloured by the same text drawn behind the field, so the text stays plain text.
- `Backspace` takes a whole mention away. `deleteWhole={false}` turns that off.

## CSS contract

```
.uir-mention-field__mention
.uir-mention-field                       data-disabled, data-floating-label, data-full-width, data-highlight, data-invalid, data-size, data-status, data-tone, data-variant
.uir-mention-field__label
.uir-mention-field__required
.uir-mention-field__control
.uir-mention-field__area
.uir-mention-field__copy
.uir-mention-field__input
.uir-mention-field__footer
.uir-mention-field__helper
.uir-mention-field__popup
.uir-mention-field__listbox
.uir-mention-field__option               data-active, data-disabled, data-index
.uir-mention-field__option-icon
.uir-mention-field__option-copy
.uir-mention-field__option-label
.uir-mention-field__option-description
.uir-mention-field__empty
```

Variables (read, never declared): `--uir-mention-field-active`, `--uir-mention-field-border`, `--uir-mention-field-border-hover`, `--uir-mention-field-fill`, `--uir-mention-field-mark`, `--uir-mention-field-menu-max-height`, `--uir-mention-field-radius`, `--uir-mention-field-ring`.

With `floatingLabel`, the outline and the focus ring are drawn by `FloatingNotch` (`src/internal`), which cuts a gap for
the label, so nothing has to be painted behind it. The same variables colour them. The control then carries
`data-floating-notch`, `data-notch-raised` and `data-notch-inert`, and `data-notch-plain` with `variant="soft"`.

## Keyboard

- `ArrowDown` and `ArrowUp` move through the list. `Enter` or `Tab` puts the active one in the text.
- `Escape` closes the list and leaves the text.
- With `onSubmit`, `Enter` sends and `Shift` with `Enter` starts a new line.

## On phones and tablets

- The field, its small buttons and the rows of the list are larger on a touch screen, and its text is at least 16px.
- The list opens at the side with more room and is never higher than that, so it does not cover the field or go under
  the keyboard.

## Accessibility

- The focus stays in the text. The active option is announced from there.
- How many there are is read out when the list changes.
- Inside a `FormField` it takes the label, the error and the required mark from it.
