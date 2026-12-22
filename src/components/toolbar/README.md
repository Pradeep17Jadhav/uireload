# Toolbar

A row of actions with arrow-key movement, where what does not fit moves into a menu.

```tsx
<Toolbar
  label="File"
  items={[
    { id: "copy", label: "Copy", icon: <CopyOutlined /> },
    { type: "separator" },
    { id: "delete", label: "Delete", icon: <DeleteOutlined />, tone: "danger" },
  ]}
  onAction={run}
/>
```

## Usage

- Items are actions, separators, spacers that push the rest to the far end, and controls of your own (`type: "custom"`).
- An action with an icon shows only that, and its `label` is its name and tooltip. `showLabel` writes it out.
- `pressed` makes an action a switch. You keep the state. `items` make it open a menu.
- Actions that do not fit move into a menu at the end, the last first. `overflow="never"` keeps one in view and `"always"` puts it in the menu. With `collapse={false}` the row wraps.
- `frame` gives it a border or a fill.
- For two to five buttons, use `ButtonGroup`. For links to pages, use `Navbar`.

## Props

| Prop        | Type                             | Default          | Notes                                                                        |
| ----------- | -------------------------------- | ---------------- | ---------------------------------------------------------------------------- |
| `items`     | `readonly ToolbarEntry[]`        | —                | The actions, separators, spacers and controls, in order.                     |
| `label`     | `string`                         | —                | What the toolbar is for: "Text formatting". Its accessible name.             |
| `onAction`  | `((id: string) => void)`         | —                | Called with the `id` of the action that was used.                            |
| `collapse`  | `boolean`                        | `true`           | Moves actions that do not fit into a menu at the end. Turned off, they wrap. |
| `variant`   | `Variant`                        | `"ghost"`        | Look of the actions that do not set their own.                               |
| `tone`      | `Tone`                           | `"neutral"`      | Colour of the actions that do not set their own.                             |
| `size`      | `Size`                           | `"md"`           | Size of every action.                                                        |
| `frame`     | `"plain" \| "outline" \| "soft"` | `"plain"`        | `plain` has no frame, `outline` has a border and `soft` a fill.              |
| `disabled`  | `boolean`                        | `false`          | Disables every action.                                                       |
| `moreLabel` | `string`                         | `"More actions"` | Accessible name of the menu at the end.                                      |
| `messages`  | `Messages`                       | —                | Replaces the built-in strings, for translation.                              |

`className`, `style`, `ref` and native attributes reach the root. `classNames` takes a class for each inner part.

## Design notes

Provenance is in `docs/references.md`.

- It measures the row, and again when its width changes. On a server every action is there.

## CSS contract

```
.uir-toolbar             data-size, data-frame, data-collapse
.uir-toolbar__item
.uir-toolbar__slot
.uir-toolbar__custom
.uir-toolbar__spacer
.uir-toolbar__separator
.uir-toolbar__more
```

Variables (read, never declared): `--uir-toolbar-border`, `--uir-toolbar-fill`, `--uir-toolbar-gap`, `--uir-toolbar-pad`, `--uir-toolbar-radius`, `--uir-toolbar-separator`.

## Keyboard

- The toolbar is one tab stop. `ArrowLeft` and `ArrowRight` move through it and around its ends, and `Home` and `End` go to the first and last.
- `Enter` or `Space` runs the action. `ArrowDown` opens a menu.
- A control of your own keeps its own keys and its place in the tab order.

## Accessibility

- The root is a `toolbar`. Give it a `label`.
- Disabled actions can still be reached, so that a screen reader finds them.
- An action that is a switch has `aria-pressed`. In the menu it is a checkbox item.
- A line with nothing on one side of it is left out.

## Gaps

- Controls of your own cannot move into the menu.
