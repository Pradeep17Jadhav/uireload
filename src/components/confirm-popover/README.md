# ConfirmPopover

A short "Are you sure?" that opens beside the button that was pressed.

A secondary component, built on `Popover`, `Button` and `Text`.

```tsx
<ConfirmPopover
  tone="danger"
  title="Remove Asha from the team?"
  description="They lose access at once."
  confirmLabel="Remove"
  onConfirm={() => remove("asha")}
>
  <Button variant="outline">Remove</Button>
</ConfirmPopover>
```

## Usage

- Put one button in it. It adds its own press to it, so do the step in `onConfirm` and not in `onClick`.
- Return a promise from `onConfirm`, and it stays open and busy until that settles. If it fails it shows `errorText`, and can be tried again.
- `skip` does the step without asking, such as when there is nothing to lose.
- `content` takes something to choose along with it, such as a checkbox.
- For a step that destroys a lot use `ConfirmDialog`. For one that can be undone, do it, and offer "Undo" in a `Toaster`.

## Props

| Prop           | Type                                             | Default     | Notes                                                                                                                                                                                   |
| -------------- | ------------------------------------------------ | ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `children`     | `ReactElement`                                   | —           | The button that asks. One element, which takes a `ref` and `onClick`.                                                                                                                   |
| `title`        | `ReactNode`                                      | —           | The question, naming what it is about: "Remove Asha?".                                                                                                                                  |
| `description`  | `ReactNode`                                      | —           | What happens on confirming.                                                                                                                                                             |
| `content`      | `ReactNode`                                      | —           | Something under the description, such as a checkbox.                                                                                                                                    |
| `open`         | `boolean`                                        | —           | Whether the question is open, when controlled.                                                                                                                                          |
| `defaultOpen`  | `boolean`                                        | `false`     | Whether the question starts open, when uncontrolled.                                                                                                                                    |
| `onOpenChange` | `((open: boolean) => void)`                      | —           | Called with the new state when the question opens or closes.                                                                                                                            |
| `onConfirm`    | `(() => void \| Promise<unknown>)`               | —           | Runs on the confirm button. Return a promise to keep the question open and busy until it settles: it closes when the promise resolves, and stays open with `errorText` when it rejects. |
| `onCancel`     | `((reason: ConfirmPopoverCancelReason) => void)` | —           | Runs when the user backs out, with how they did it.                                                                                                                                     |
| `skip`         | `boolean`                                        | `false`     | Does the step at once, without a question, while there is nothing to lose.                                                                                                              |
| `confirmLabel` | `ReactNode`                                      | —           | Text of the confirm button. Name the action, such as "Remove". "Confirm" by default.                                                                                                    |
| `cancelLabel`  | `ReactNode`                                      | —           | Text of the cancel button. "Cancel" by default.                                                                                                                                         |
| `hideCancel`   | `boolean`                                        | `false`     | Leaves out the cancel button. Escape and a press outside still cancel.                                                                                                                  |
| `tone`         | `Tone`                                           | `"primary"` | `danger` for a step that cannot be undone. Colours the icon and the confirm button.                                                                                                     |
| `icon`         | `ReactNode`                                      | —           | Icon beside the title. The tone's own icon by default; `false` for none.                                                                                                                |
| `errorText`    | `ReactNode \| ((error: unknown) => ReactNode)`   | —           | Shown when `onConfirm` rejects. Give a function to build it from the error.                                                                                                             |
| `initialFocus` | `"cancel" \| "confirm"`                          | —           | Button focused on opening. `cancel` by default when the tone is `danger`, otherwise `confirm`.                                                                                          |
| `actionsAlign` | `"end" \| "fill"`                                | `"end"`     | Puts the buttons side by side at the end, or gives each half of the width.                                                                                                              |
| `size`         | `Size`                                           | `"sm"`      | Size of the buttons.                                                                                                                                                                    |
| `messages`     | `Messages`                                       | —           | Replaces the built-in strings, for translation.                                                                                                                                         |

`className`, `style`, `ref` and native attributes reach the popover. `classNames` takes a class for each inner part.

## Design notes

Provenance is in `docs/references.md`.

- `onCancel` says how it was left: the button, `Escape` or a press outside.

## CSS contract

```
.uir-confirm-popover                data-busy
.uir-confirm-popover__body          data-tone
.uir-confirm-popover__icon
.uir-confirm-popover__copy
.uir-confirm-popover__title
.uir-confirm-popover__description
.uir-confirm-popover__content
.uir-confirm-popover__error
.uir-confirm-popover__actions       data-align
.uir-confirm-popover__cancel
.uir-confirm-popover__confirm
```

Variables (read, never declared): `--uir-confirm-popover-icon-size`, `--uir-confirm-popover-width`.

## Keyboard

- `Escape` cancels, unless it is busy.
- `Tab` stays inside until it is answered.

## Accessibility

- It is a `dialog`, named by the title and described by the description.
- The focus starts on the confirm button, and on Cancel when the tone is `danger`. It returns to the button that opened it.
- A failure is read out at once.
