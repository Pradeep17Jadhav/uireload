# ConfirmDialog

A question before a step that matters, with a button to go on and one to go back.

A secondary component, built on `Dialog`, `Button`, `Alert`, `Avatar`, `Text` and `Textbox`.

```tsx
<ConfirmDialog
  open={open}
  onOpenChange={setOpen}
  tone="danger"
  title="Delete the March report?"
  description="It is removed for everyone. This cannot be undone."
  confirmLabel="Delete"
  onConfirm={() => deleteReport(id)}
/>
```

## Usage

- Name the step in the title and on the button: "Delete", not "Yes".
- Return a promise from `onConfirm` and the dialog stays open and busy until it settles. If it fails, the dialog shows `errorText` and can be tried again.
- `requireText` asks for a word to be typed first, for the few things that cannot be brought back.
- `onCancel` says how it was left: the button, `Escape` or the backdrop.
- `hideCancel` makes it a notice with one button.
- Do not ask about things that can be undone. Do them, and offer "Undo" in a `Toaster`. For a form or longer content, use `Dialog`.

## Props

| Prop                   | Type                                            | Default     | Notes                                                                                                                                                                                 |
| ---------------------- | ----------------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `title`                | `ReactNode`                                     | —           | The question, naming the thing it is about: "Delete the March report?".                                                                                                               |
| `description`          | `ReactNode`                                     | —           | What happens on confirming, and whether it can be undone.                                                                                                                             |
| `children`             | `ReactNode`                                     | —           | Extra content under the description, such as a checkbox or a list of what is affected.                                                                                                |
| `open`                 | `boolean`                                       | —           | Whether the dialog is open, when controlled.                                                                                                                                          |
| `defaultOpen`          | `boolean`                                       | `false`     | Whether the dialog starts open, when uncontrolled.                                                                                                                                    |
| `onOpenChange`         | `((open: boolean) => void)`                     | —           | Called with the new state when the dialog asks to open or close.                                                                                                                      |
| `onConfirm`            | `(() => void \| Promise<unknown>)`              | —           | Runs on the confirm button. Return a promise to keep the dialog open and busy until it settles: it closes when the promise resolves, and stays open with `errorText` when it rejects. |
| `onCancel`             | `((reason: ConfirmDialogCancelReason) => void)` | —           | Runs when the user backs out, with how they did it.                                                                                                                                   |
| `confirmLabel`         | `ReactNode`                                     | `"Confirm"` | Text of the confirm button. Name the action, such as "Delete".                                                                                                                        |
| `cancelLabel`          | `ReactNode`                                     | `"Cancel"`  | Text of the cancel button.                                                                                                                                                            |
| `hideCancel`           | `boolean`                                       | `false`     | Leaves out the cancel button, for a notice with one way on.                                                                                                                           |
| `tone`                 | `Tone`                                          | `"primary"` | `danger` for a step that cannot be undone. Colours the icon and the confirm button.                                                                                                   |
| `icon`                 | `ReactNode`                                     | —           | Icon beside the title. The tone's own icon by default; `false` for none.                                                                                                              |
| `loading`              | `boolean`                                       | `false`     | Keeps the confirm button busy, when you track the work yourself.                                                                                                                      |
| `confirmDisabled`      | `boolean`                                       | `false`     | Keeps the confirm button off, for example until a checkbox in `children` is ticked.                                                                                                   |
| `requireText`          | `string`                                        | —           | Text the user has to type before confirming, for the rare step that needs a second thought.                                                                                           |
| `errorText`            | `ReactNode \| ((error: unknown) => ReactNode)`  | —           | Shown when `onConfirm` rejects. Give a function to build it from the error.                                                                                                           |
| `initialFocus`         | `"cancel" \| "confirm"`                         | —           | Button focused on opening. `cancel` by default when the tone is `danger`, otherwise `confirm`.                                                                                        |
| `closeOnBackdropPress` | `boolean`                                       | `false`     | Lets a press outside the dialog cancel it.                                                                                                                                            |
| `align`                | `"start" \| "center"`                           | `"start"`   | Centres the icon and the text, with full-width buttons.                                                                                                                               |
| `size`                 | `Size`                                          | `"sm"`      | Size of the dialog.                                                                                                                                                                   |
| `messages`             | `Messages`                                      | —           | Replaces the built-in strings, by key.                                                                                                                                                |

`className`, `style`, `ref` and native attributes reach the dialog. `classNames` takes a class for each inner part.

## Design notes

Provenance is in `docs/references.md`.

- A press on the backdrop does nothing by default, because a stray click is not an answer.

## CSS contract

```
.uir-confirm-dialog               data-align
.uir-confirm-dialog__glyph
.uir-confirm-dialog__body
.uir-confirm-dialog__icon
.uir-confirm-dialog__copy
.uir-confirm-dialog__title
.uir-confirm-dialog__description
.uir-confirm-dialog__content
.uir-confirm-dialog__require
.uir-confirm-dialog__error
.uir-confirm-dialog__actions
.uir-confirm-dialog__cancel
.uir-confirm-dialog__confirm
```

Variables (read, never declared): `--uir-confirm-dialog-icon-size`.

## Keyboard

- `Escape` cancels, unless it is busy or `closeOnEscape` is off.
- `Tab` stays inside the dialog.
- `Enter` in the text field confirms, once the text is right.

## Accessibility

- It is an `alertdialog`, named by the title and described by the description, so both are read when it opens.
- The focus starts on the confirm button, and on Cancel when the tone is `danger`. With `requireText` it starts in the field. `initialFocus` changes that.
- The focus returns to what opened it.
- A failure is read out at once.
