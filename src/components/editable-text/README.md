# EditableText

Text that people can change where it stands, without a form.

```tsx
<EditableText
  as="h1"
  label="Report name"
  value={name}
  required
  onValueChange={(next) => saveName(next)}
/>
```

## Usage

- `onValueChange` is called when the text is saved, and not while typing. Return a promise from it, and the field waits. When it fails the field stays open with `errorText`, and nothing typed is lost.
- `label` names the field. It is not shown.
- `onLeave` says what a press elsewhere does: `save`, `cancel` or `keep`.
- `validate` gives a sentence when the text cannot be saved.
- `trigger="icon"` leaves the text alone, for a text that holds links.
- `showActions` shows buttons to save and cancel. They are there by default with `multiline`.

## Props

| Prop              | Type                                            | Default     | Notes                                                                                                                                                                                     |
| ----------------- | ----------------------------------------------- | ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `value`           | `string`                                        | —           | The text, when controlled.                                                                                                                                                                |
| `defaultValue`    | `string`                                        | —           | The text it starts with, when uncontrolled.                                                                                                                                               |
| `onValueChange`   | `((value: string) => void \| Promise<unknown>)` | —           | Called with the new text when it is saved, and not while it is typed. Return a promise and the field stays open and busy until it settles; when it fails, it stays open with `errorText`. |
| `editing`         | `boolean`                                       | —           | Whether it is being edited, when controlled.                                                                                                                                              |
| `defaultEditing`  | `boolean`                                       | `false`     | Whether it starts being edited, when uncontrolled.                                                                                                                                        |
| `onEditingChange` | `((editing: boolean) => void)`                  | —           | Called with the new state when editing starts and ends.                                                                                                                                   |
| `onCancel`        | `(() => void)`                                  | —           | Called when the changes are thrown away.                                                                                                                                                  |
| `label`           | `string`                                        | —           | What the text is: "Project name". The name of the field for a screen reader.                                                                                                              |
| `placeholder`     | `string`                                        | —           | Shown while there is no text. "Add text" by default.                                                                                                                                      |
| `trigger`         | `EditableTextTrigger`                           | `"press"`   | What starts editing.                                                                                                                                                                      |
| `icon`            | `"hover" \| "always" \| "none"`                 | `"hover"`   | When the pencil shows: when pointed at, always, or never. It always shows for `trigger="icon"`.                                                                                           |
| `multiline`       | `boolean`                                       | `false`     | Edits several lines. Enter starts a new one, and Control or Command with Enter saves.                                                                                                     |
| `showActions`     | `boolean`                                       | —           | Shows a button to save and one to cancel. On by default for `multiline`.                                                                                                                  |
| `onLeave`         | `"save" \| "cancel" \| "keep"`                  | `"save"`    | What leaving the field does with the changes.                                                                                                                                             |
| `selectOnEdit`    | `boolean`                                       | `true`      | Selects all of the text when editing starts.                                                                                                                                              |
| `required`        | `boolean`                                       | `false`     | The text may not be empty. An empty one is put back.                                                                                                                                      |
| `maxLength`       | `number`                                        | —           | The most letters it can have.                                                                                                                                                             |
| `showCount`       | `boolean`                                       | `false`     | Shows how many letters there are, out of `maxLength`.                                                                                                                                     |
| `validate`        | `((value: string) => string)`                   | —           | What is wrong with a text, or `undefined` when it is fine. A text with something wrong is not saved.                                                                                      |
| `errorText`       | `ReactNode \| ((error: unknown) => ReactNode)`  | —           | Shown when saving failed. Give a function to build it from the error.                                                                                                                     |
| `renderText`      | `((value: string) => ReactNode)`                | —           | Shows the text your way, such as a price from a number.                                                                                                                                   |
| `as`              | `ElementType`                                   | `"div"`     | The element around the text, such as `"h1"`. It keeps the size and weight of the text around it.                                                                                          |
| `tone`            | `Tone`                                          | `"primary"` | Colour of the frame while it is edited.                                                                                                                                                   |
| `size`            | `Size`                                          | `"md"`      | Size of the buttons and the room around the text.                                                                                                                                         |
| `fullWidth`       | `boolean`                                       | `false`     | Fills the width there is.                                                                                                                                                                 |
| `disabled`        | `boolean`                                       | `false`     | Shows the text and does not let it be edited.                                                                                                                                             |
| `name`            | `string`                                        | —           | Name of the text in a form.                                                                                                                                                               |
| `form`            | `string`                                        | —           | Id of the form to send the value with, when the field is not inside it.                                                                                                                   |
| `messages`        | `Messages`                                      | —           | Replaces the built-in strings, for translation.                                                                                                                                           |
| `slotProps`       | `PartSlotProps<EditableTextPart>`               | —           | Native attributes per inner part.                                                                                                                                                         |

`className`, `style`, `ref` and native attributes reach the root, which is `as`. `classNames` takes a class for each inner part, and `slotProps` its attributes.

## Design notes

Provenance is in `docs/references.md`.

- The field has the font of the text around it and grows as it is typed, so nothing jumps.
- A text that is saved unchanged is not reported.

## CSS contract

```
.uir-editable-text            data-busy, data-disabled, data-editing, data-empty, data-full-width, data-icon, data-invalid, data-multiline, data-size, data-tone, data-trigger
.uir-editable-text__editor
.uir-editable-text__frame
.uir-editable-text__room
.uir-editable-text__actions
.uir-editable-text__count
.uir-editable-text__error
.uir-editable-text__display
.uir-editable-text__text
.uir-editable-text__edit
.uir-editable-text__input
```

Variables (read, never declared): `--uir-editable-text-fill`, `--uir-editable-text-hover`, `--uir-editable-text-radius`, `--uir-editable-text-ring`.

## Keyboard

- `Enter` on the button starts editing.
- `Enter` saves. With `multiline` it starts a new line, and `Ctrl` or `Cmd` with `Enter` saves.
- `Escape` puts the old text back. A dialog around it stays open.

## Accessibility

- There is always a real button to edit, named "Edit: Report name", whether or not the pencil shows.
- The focus goes into the field, and back to the button afterwards.
- What is wrong is read out at once, and describes the field.
