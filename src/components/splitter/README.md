# Splitter

Panels side by side or on top of each other, with handles to change their sizes.

```tsx
<Splitter
  style={{ blockSize: "20rem" }}
  panels={[
    {
      id: "files",
      label: "Files",
      defaultSize: 30,
      minSize: 15,
      collapsible: true,
      content: <Files />,
    },
    { id: "editor", label: "Editor", content: <Editor /> },
  ]}
/>
```

## Usage

- Sizes are in percent of the splitter. Panels without a `defaultSize` share the rest.
- Give it a height. The panels scroll by themselves.
- `onSizesChange` reports every step of a drag. `onSizesCommit` reports once at the end, and is the place to save the sizes.
- `collapsible` lets a panel close when it is dragged past half of its smallest size.
- A double press on a handle goes back to the sizes it started with.
- Put a splitter in a panel for a layout in both directions.
- For a sidebar with navigation, use `AppShell`.

## Props

| Prop            | Type                          | Default        | Notes                                                                       |
| --------------- | ----------------------------- | -------------- | --------------------------------------------------------------------------- |
| `panels`        | `readonly SplitterPanel[]`    | —              | Two or more panels, in order.                                               |
| `sizes`         | `readonly number[]`           | —              | The sizes in percent, one for each panel, when you control them.            |
| `onSizesChange` | `((sizes: number[]) => void)` | —              | Called with the new sizes while a handle moves.                             |
| `onSizesCommit` | `((sizes: number[]) => void)` | —              | Called once with the sizes when a handle is let go. The place to save them. |
| `orientation`   | `"horizontal" \| "vertical"`  | `"horizontal"` | `horizontal` puts the panels side by side, `vertical` on top of each other. |
| `step`          | `number`                      | `5`            | How far an arrow key moves a handle, in percent.                            |
| `disabled`      | `boolean`                     | `false`        | Stops all handles.                                                          |
| `grip`          | `boolean`                     | `true`         | Draws a grip in the middle of the handles.                                  |
| `messages`      | `Messages`                    | —              | Replaces the built-in strings, for translation.                             |

`className`, `style`, `ref` and native attributes reach the root. `classNames` takes a class for each inner part.

## Design notes

Provenance is in `docs/references.md`.

- Only the two panels beside a handle change, so the others stay where they are.

## CSS contract

```
.uir-splitter          data-orientation, data-dragging, data-disabled
.uir-splitter__panel   data-collapsed
.uir-splitter__handle  data-active
.uir-splitter__grip
```

Variables (read, never declared): `--uir-splitter-active`, `--uir-splitter-grip`, `--uir-splitter-handle-size`, `--uir-splitter-line`.

## Keyboard

- Each handle is a tab stop. The arrow keys that run along the splitter move it by `step`.
- `Home` and `End` make the panel before it as small or as large as it can be.
- `Enter` closes a panel that may close, and opens it to the size it had.

## Accessibility

- A handle is a `separator` with the size of the panel before it, named after that panel: "Resize Files".
- A closed panel is out of the tab order and hidden from screen readers.
- The handle is wider than the line it draws, so it is easy to hit.

## Gaps

- No limits in pixels. `minSize` and `maxSize` are percentages.
