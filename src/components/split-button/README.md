# SplitButton

A main action with a menu of alternatives beside it.

```tsx
<SplitButton
  variant="solid"
  tone="primary"
  onClick={save}
  items={[
    { id: "draft", label: "Save as draft" },
    { id: "close", label: "Save and close" },
  ]}
  onAction={(id) => saveAs(id)}
>
  Save
</SplitButton>
```

## Usage

- `onClick` is the main action. `items` and `onAction` are the menu's, and work as in `Menu`, with icons, groups and submenus.
- Put the choice that is right most of the time on the button, and not again in the menu.
- `loading` shows that the main action is running and keeps both halves from being pressed. `menuDisabled` turns off the arrow alone.
- `open`, `defaultOpen` and `onOpenChange` control the menu.
- When no choice is the usual one, use a `Button` that opens a `Menu`.

## Props

| Prop           | Type                        | Default          | Notes                                                                            |
| -------------- | --------------------------- | ---------------- | -------------------------------------------------------------------------------- |
| `children`     | `ReactNode`                 | —                | The main action, in a word or two: "Save".                                       |
| `items`        | `readonly MenuEntry[]`      | —                | The other actions, as in `Menu`.                                                 |
| `onAction`     | `((id: string) => void)`    | —                | Called with the `id` of the action picked from the menu.                         |
| `variant`      | `Variant`                   | `"outline"`      | Look of both halves.                                                             |
| `tone`         | `Tone`                      | `"neutral"`      | Colour of both halves.                                                           |
| `size`         | `Size`                      | `"md"`           | Size of both halves.                                                             |
| `shape`        | `Shape`                     | `"rounded"`      | Corners of the two buttons together.                                             |
| `disabled`     | `boolean`                   | `false`          | Disables both halves.                                                            |
| `menuDisabled` | `boolean`                   | `false`          | Disables only the arrow, when there is no other way to do it right now.          |
| `loading`      | `boolean`                   | `false`          | Shows that the main action is running, and keeps both halves from being pressed. |
| `startIcon`    | `ReactNode`                 | —                | An icon before the text of the main action.                                      |
| `menuLabel`    | `string`                    | `"More options"` | Accessible name of the arrow and its menu.                                       |
| `placement`    | `MenuPlacement`             | `"bottom"`       | Where the menu opens.                                                            |
| `open`         | `boolean`                   | —                | Whether the menu is open, when you control it.                                   |
| `defaultOpen`  | `boolean`                   | `false`          | Whether the menu starts open.                                                    |
| `onOpenChange` | `((open: boolean) => void)` | —                | Called when the menu opens or closes.                                            |
| `fullWidth`    | `boolean`                   | `false`          | Fills the width. The main action takes what the arrow leaves.                    |
| `messages`     | `Messages`                  | —                | Replaces the built-in strings, for translation.                                  |

`className` and `style` go to the root. `ref` and native attributes reach the main button. `classNames` takes a class for each inner part.

## Design notes

Provenance is in `docs/references.md`.

- It is a `ButtonGroup` with a `Button`, an `IconButton` and a `Menu`, and takes their variables.

## CSS contract

```
.uir-split-button          data-open
.uir-split-button__button
.uir-split-button__toggle
```

Variables (read, never declared): `--uir-split-button-toggle-size`.

## Keyboard

- Both halves are tab stops. `Enter` or `Space` presses them.
- `ArrowDown` and `ArrowUp` on the arrow open the menu at its first or last item.
- `Alt+ArrowDown` opens it from the main button too.
- In the menu the keys are those of `Menu`, and `Escape` goes back to the arrow.

## Accessibility

- The arrow is named "More options". Set `menuLabel` to say what the options are: "More ways to save".
- The arrow has `aria-haspopup="menu"` and `aria-expanded`.
