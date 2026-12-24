# ButtonGroup

Related buttons joined into one unit.

```tsx
<ButtonGroup label="Export" variant="outline">
  <Button>PDF</Button>
  <Button>CSV</Button>
  <Button>Print</Button>
</ButtonGroup>
```

## Usage

- It takes `Button`, `IconButton` and `ToggleButton`.
- `variant`, `tone`, `size` and `disabled` on the group reach every button. A button's own props win.
- `attached={false}` keeps a small gap between the buttons and lets them wrap.
- `orientation="vertical"` stacks them. `fullWidth` gives every button the same width.
- To choose a value, use `ToggleButtonGroup`. For one action with alternatives, use `SplitButton`. For many actions, use `Toolbar`.

## Props

| Prop          | Type                         | Default        | Notes                                                                                                               |
| ------------- | ---------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------- |
| `children`    | `ReactNode`                  | —              | The buttons: `Button`, `IconButton` or `ToggleButton`.                                                              |
| `label`       | `string`                     | —              | What the buttons have in common: "Text alignment". The group's accessible name.                                     |
| `variant`     | `Variant`                    | —              | Look of every button that does not set its own.                                                                     |
| `tone`        | `Tone`                       | —              | Colour of every button that does not set its own.                                                                   |
| `size`        | `Size`                       | —              | Size of every button that does not set its own.                                                                     |
| `shape`       | `Shape`                      | —              | Corners of the group, or of each button when they are not `attached`.                                               |
| `disabled`    | `boolean`                    | `false`        | Disables every button that does not say otherwise.                                                                  |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | Whether the buttons run along a line or are stacked.                                                                |
| `attached`    | `boolean`                    | `true`         | Joins the buttons into one shape. Turned off, they keep a small gap and wrap to a new line when there is no room. * |
| `fullWidth`   | `boolean`                    | `false`        | Fills the width, with every button the same size.                                                                   |

`className`, `style`, `ref` and native attributes reach the root.

## Design notes

Provenance is in `docs/references.md`.

- The buttons find the group's props through context, so they can be inside a fragment or a component of your own.

## CSS contract

```
.uir-button-group  data-orientation, data-attached, data-full-width, data-shape
```

Variables (read, never declared): `--uir-button-group-gap`, `--uir-button-group-radius`.

## Keyboard

- Every button is a tab stop of its own, and keeps its keys.

## Accessibility

- The root is a `group`. Give it a `label` that says what the buttons have in common.
- The button with the focus is drawn above its neighbours, so that its ring is whole.
